package com.eservices.notification.service;

import com.eservices.notification.domain.*;
import com.eservices.notification.dto.NotificationDto;
import com.eservices.notification.dto.NotificationTemplateDto;
import com.eservices.notification.dto.SendNotificationRequest;
import com.eservices.notification.mapper.NotificationMapper;
import com.eservices.notification.provider.NotificationProvider;
import com.eservices.notification.provider.ProviderResult;
import com.eservices.notification.repository.NotificationRepository;
import com.eservices.notification.repository.NotificationTemplateRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notificationRepo;
    private final NotificationTemplateRepository templateRepo;
    private final NotificationDispatcher dispatcher;
    private final NotificationMapper mapper;

    @Transactional
    public NotificationDto send(SendNotificationRequest request) {
        NotificationChannel channel = NotificationChannel.valueOf(request.getChannel());
        NotificationTemplate template = templateRepo.findByTemplateCodeAndChannel(
                request.getTemplateCode(), channel)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Template not found: " + request.getTemplateCode() + "/" + channel));

        Map<String, String> variables = request.getVariables() != null ? request.getVariables() : Map.of();
        String lang = request.getLanguage() != null ? request.getLanguage() : "en";

        Notification notification = Notification.builder()
                .templateId(template.getId())
                .channel(channel)
                .recipient(request.getRecipient())
                .subject(template.renderSubject(lang, variables))
                .body(template.renderBody(lang, variables))
                .language(lang)
                .referenceType(request.getReferenceType())
                .referenceId(request.getReferenceId())
                .metadata(variables)
                .build();

        notification = notificationRepo.save(notification);
        deliver(notification);
        return mapper.toDto(notification);
    }

    @Transactional
    public NotificationDto sendDirect(String recipient, NotificationChannel channel,
                                       String subject, String body, String referenceType, String referenceId) {
        Notification notification = Notification.builder()
                .channel(channel)
                .recipient(recipient)
                .subject(subject)
                .body(body)
                .referenceType(referenceType)
                .referenceId(referenceId)
                .build();

        notification = notificationRepo.save(notification);
        deliver(notification);
        return mapper.toDto(notification);
    }

    private void deliver(Notification notification) {
        NotificationProvider provider = dispatcher.getProvider(notification.getChannel());
        if (provider == null) {
            log.error("No provider for channel: {}", notification.getChannel());
            notification.markFailed();
            notification.addDeliveryLog("NONE", DeliveryStatus.FAILED, null, null, "No provider configured");
            notificationRepo.save(notification);
            return;
        }

        notification.setStatus(NotificationStatus.SENDING);
        try {
            ProviderResult result = provider.send(notification);
            if (result.isSuccess()) {
                notification.markSent();
                notification.addDeliveryLog(provider.getProviderName(), DeliveryStatus.SUCCESS,
                        result.getMessageId(), result.getResponse(), null);
            } else {
                notification.markFailed();
                notification.addDeliveryLog(provider.getProviderName(), DeliveryStatus.FAILED,
                        null, null, result.getErrorMessage());
            }
        } catch (Exception e) {
            log.error("Delivery error for notification {}: {}", notification.getId(), e.getMessage());
            notification.markFailed();
            notification.addDeliveryLog(provider.getProviderName(), DeliveryStatus.FAILED,
                    null, null, e.getMessage());
        }
        notificationRepo.save(notification);
    }

    @Scheduled(fixedDelayString = "${notification.retry.delay-ms:5000}")
    @Transactional
    public void retryFailedNotifications() {
        List<Notification> retryable = notificationRepo.findRetryable(Instant.now());
        if (!retryable.isEmpty()) {
            log.info("Retrying {} notifications", retryable.size());
            retryable.forEach(this::deliver);
        }
    }

    @Transactional(readOnly = true)
    public NotificationDto getById(UUID id) {
        return mapper.toDto(notificationRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Notification not found: " + id)));
    }

    @Transactional(readOnly = true)
    public Page<NotificationDto> listByReference(String referenceType, String referenceId, int page, int size) {
        return notificationRepo.findByReferenceTypeAndReferenceId(referenceType, referenceId,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(mapper::toDto);
    }

    @Transactional(readOnly = true)
    public Page<NotificationDto> listByRecipient(String recipient, int page, int size) {
        return notificationRepo.findByRecipient(recipient,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(mapper::toDto);
    }

    @Transactional(readOnly = true)
    public Page<NotificationDto> listByStatus(NotificationStatus status, int page, int size) {
        return notificationRepo.findByStatus(status,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(mapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<NotificationTemplateDto> listTemplates() {
        return mapper.toTemplateDtoList(templateRepo.findByActiveTrue());
    }
}
