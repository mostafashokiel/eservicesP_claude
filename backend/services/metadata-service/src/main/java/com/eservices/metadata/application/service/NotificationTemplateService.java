package com.eservices.metadata.application.service;

import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.mapper.NotificationTemplateMapper;
import com.eservices.metadata.domain.model.NotificationTemplate;
import com.eservices.metadata.domain.model.ServiceDefinition;
import com.eservices.metadata.domain.repository.NotificationTemplateRepository;
import com.eservices.metadata.domain.repository.ServiceDefinitionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class NotificationTemplateService {

    private final ServiceDefinitionRepository serviceRepository;
    private final NotificationTemplateRepository templateRepository;
    private final NotificationTemplateMapper mapper;

    public NotificationTemplateDto create(UUID serviceId, CreateNotificationTemplateRequest request) {
        ServiceDefinition service = findServiceOrThrow(serviceId);
        NotificationTemplate template = mapper.toEntity(request);
        template.setServiceDefinition(service);
        template = templateRepository.save(template);
        log.info("Created notification template '{}' for service {}", template.getTemplateCode(), serviceId);
        return mapper.toDto(template);
    }

    @Transactional(readOnly = true)
    public List<NotificationTemplateDto> list(UUID serviceId) {
        assertServiceExists(serviceId);
        return mapper.toDtoList(templateRepository.findByServiceDefinitionId(serviceId));
    }

    @Transactional(readOnly = true)
    public NotificationTemplateDto getById(UUID id) {
        return templateRepository.findById(id)
                .map(mapper::toDto)
                .orElseThrow(() -> new EntityNotFoundException("NotificationTemplate not found: " + id));
    }

    public NotificationTemplateDto update(UUID serviceId, UUID templateId, UpdateNotificationTemplateRequest request) {
        assertServiceExists(serviceId);
        NotificationTemplate template = templateRepository.findById(templateId)
                .orElseThrow(() -> new EntityNotFoundException("NotificationTemplate not found: " + templateId));
        mapper.updateEntity(request, template);
        template = templateRepository.save(template);
        log.info("Updated notification template {} in service {}", templateId, serviceId);
        return mapper.toDto(template);
    }

    public void delete(UUID serviceId, UUID templateId) {
        assertServiceExists(serviceId);
        if (!templateRepository.existsById(templateId)) {
            throw new EntityNotFoundException("NotificationTemplate not found: " + templateId);
        }
        templateRepository.deleteById(templateId);
        log.info("Deleted notification template {} from service {}", templateId, serviceId);
    }

    private ServiceDefinition findServiceOrThrow(UUID serviceId) {
        return serviceRepository.findById(serviceId)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + serviceId));
    }

    private void assertServiceExists(UUID serviceId) {
        if (!serviceRepository.existsById(serviceId)) {
            throw new EntityNotFoundException("ServiceDefinition not found: " + serviceId);
        }
    }
}
