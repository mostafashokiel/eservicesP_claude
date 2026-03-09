package com.eservices.casemanagement.application.service;

import com.eservices.casemanagement.application.dto.*;
import com.eservices.casemanagement.application.mapper.CaseMapper;
import com.eservices.casemanagement.domain.model.*;
import com.eservices.casemanagement.domain.repository.CaseApplicationRepository;
import com.eservices.common.outbox.OutboxEvent;
import com.eservices.common.outbox.OutboxEventRepository;
import com.eservices.events.case_.CaseSubmittedEvent;
import com.eservices.events.case_.CaseStatusChangedEvent;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CaseApplicationService {

    private final CaseApplicationRepository caseRepository;
    private final OutboxEventRepository outboxRepository;
    private final CaseMapper caseMapper;
    private final ObjectMapper objectMapper;

    @Transactional
    public CaseApplicationDto createCase(CreateCaseRequest request) {
        CaseApplication caseApp = CaseApplication.builder()
                .referenceNumber(generateReferenceNumber())
                .serviceDefinitionId(request.getServiceDefinitionId())
                .serviceNameEn(request.getServiceNameEn())
                .serviceNameAr(request.getServiceNameAr())
                .applicantId(request.getApplicantId())
                .applicantName(request.getApplicantName())
                .applicantEmail(request.getApplicantEmail())
                .applicantPhone(request.getApplicantPhone())
                .status(CaseStatus.DRAFT)
                .formData(request.getFormData())
                .priority(request.getPriority() != null ?
                        CasePriority.valueOf(request.getPriority()) : CasePriority.NORMAL)
                .build();

        caseApp = caseRepository.save(caseApp);

        if (request.isSubmitImmediately()) {
            caseApp.submit(request.getApplicantId(), request.getApplicantName());
            caseApp = caseRepository.save(caseApp);
            publishCaseSubmittedEvent(caseApp);
        }

        log.info("Created case {} with ref {}", caseApp.getId(), caseApp.getReferenceNumber());
        return caseMapper.toDto(caseApp);
    }

    @Transactional
    public CaseApplicationDto submitCase(UUID caseId, UUID actorId, String actorName) {
        CaseApplication caseApp = findById(caseId);
        caseApp.submit(actorId, actorName);
        caseApp = caseRepository.save(caseApp);
        publishCaseSubmittedEvent(caseApp);
        log.info("Submitted case {}", caseId);
        return caseMapper.toDto(caseApp);
    }

    @Transactional
    public CaseApplicationDto transitionCase(UUID caseId, TransitionRequest request) {
        CaseApplication caseApp = findById(caseId);
        CaseStatus previousStatus = caseApp.getStatus();
        CaseStatus targetStatus = CaseStatus.valueOf(request.getTargetStatus());

        caseApp.transitionTo(targetStatus, request.getActorId(), request.getActorName(), request.getReason());
        caseApp = caseRepository.save(caseApp);

        publishStatusChangedEvent(caseApp, previousStatus.name());
        log.info("Transitioned case {} from {} to {}", caseId, previousStatus, targetStatus);
        return caseMapper.toDto(caseApp);
    }

    @Transactional(readOnly = true)
    public CaseApplicationDto getById(UUID caseId) {
        CaseApplication caseApp = findById(caseId);
        return caseMapper.toDto(caseApp);
    }

    @Transactional(readOnly = true)
    public CaseApplicationDto getByReferenceNumber(String referenceNumber) {
        CaseApplication caseApp = caseRepository.findByReferenceNumber(referenceNumber)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + referenceNumber));
        return caseMapper.toDto(caseApp);
    }

    @Transactional(readOnly = true)
    public Page<CaseApplicationDto> listCases(CaseStatus status, UUID applicantId, UUID serviceId, Pageable pageable) {
        return caseRepository.findWithFilters(status, applicantId, serviceId, pageable)
                .map(caseMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Page<CaseApplicationDto> listByOfficer(UUID officerId, Pageable pageable) {
        return caseRepository.findByAssignedOfficer(officerId, pageable)
                .map(caseMapper::toDto);
    }

    @Transactional(readOnly = true)
    public CaseStatisticsDto getStatistics() {
        return CaseStatisticsDto.builder()
                .draft(caseRepository.countByStatus(CaseStatus.DRAFT))
                .submitted(caseRepository.countByStatus(CaseStatus.SUBMITTED))
                .underReview(caseRepository.countByStatus(CaseStatus.UNDER_REVIEW))
                .approved(caseRepository.countByStatus(CaseStatus.APPROVED))
                .rejected(caseRepository.countByStatus(CaseStatus.REJECTED))
                .returned(caseRepository.countByStatus(CaseStatus.RETURNED))
                .cancelled(caseRepository.countByStatus(CaseStatus.CANCELLED))
                .total(caseRepository.count())
                .build();
    }

    private CaseApplication findById(UUID id) {
        return caseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + id));
    }

    private String generateReferenceNumber() {
        String prefix = "CASE-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-";
        return caseRepository.findMaxReferenceNumberByPrefix(prefix)
                .map(max -> {
                    String seq = max.substring(prefix.length());
                    int next = Integer.parseInt(seq) + 1;
                    return prefix + String.format("%04d", next);
                })
                .orElse(prefix + "0001");
    }

    private void publishCaseSubmittedEvent(CaseApplication caseApp) {
        try {
            CaseSubmittedEvent event = CaseSubmittedEvent.builder()
                    .caseId(caseApp.getId())
                    .referenceNumber(caseApp.getReferenceNumber())
                    .serviceDefinitionId(caseApp.getServiceDefinitionId())
                    .applicantId(caseApp.getApplicantId())
                    .build();

            OutboxEvent outbox = new OutboxEvent();
            outbox.setAggregateType("Case");
            outbox.setAggregateId(caseApp.getId().toString());
            outbox.setEventType("case.application.submitted");
            outbox.setTopic("case.application.submitted");
            outbox.setPayload(objectMapper.writeValueAsString(event));
            outboxRepository.save(outbox);
        } catch (Exception e) {
            log.error("Failed to publish CaseSubmittedEvent for case {}", caseApp.getId(), e);
        }
    }

    private void publishStatusChangedEvent(CaseApplication caseApp, String previousStatus) {
        try {
            CaseStatusChangedEvent event = CaseStatusChangedEvent.builder()
                    .caseId(caseApp.getId())
                    .referenceNumber(caseApp.getReferenceNumber())
                    .previousStatus(previousStatus)
                    .newStatus(caseApp.getStatus().name())
                    .build();

            OutboxEvent outbox = new OutboxEvent();
            outbox.setAggregateType("Case");
            outbox.setAggregateId(caseApp.getId().toString());
            outbox.setEventType("case.application.status_changed");
            outbox.setTopic("case.application.status_changed");
            outbox.setPayload(objectMapper.writeValueAsString(event));
            outboxRepository.save(outbox);
        } catch (Exception e) {
            log.error("Failed to publish CaseStatusChangedEvent for case {}", caseApp.getId(), e);
        }
    }
}
