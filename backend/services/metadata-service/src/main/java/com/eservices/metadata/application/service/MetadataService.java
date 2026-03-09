package com.eservices.metadata.application.service;

import com.eservices.common.outbox.OutboxEvent;
import com.eservices.common.outbox.OutboxEventRepository;
import com.eservices.metadata.application.dto.*;
import com.eservices.metadata.application.mapper.ServiceDefinitionMapper;
import com.eservices.metadata.domain.model.*;
import com.eservices.metadata.domain.repository.ServiceDefinitionRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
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
public class MetadataService {

    private final ServiceDefinitionRepository repository;
    private final ServiceDefinitionMapper mapper;
    private final OutboxEventRepository outboxRepository;
    private final ObjectMapper objectMapper;
    private final VersioningService versioningService;

    public ServiceDefinitionDto create(CreateServiceDefinitionRequest request) {
        ServiceDefinition entity = mapper.toEntity(request);
        entity = repository.save(entity);
        log.info("Created ServiceDefinition: {} ({})", entity.getServiceCode(), entity.getId());
        return mapper.toDto(entity);
    }

    @Transactional(readOnly = true)
    public ServiceDefinitionDto getById(UUID id) {
        return repository.findByIdWithDetails(id)
                .map(mapper::toDto)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + id));
    }

    @Transactional(readOnly = true)
    public ServiceDefinitionDto getByServiceCode(String serviceCode) {
        return repository.findByServiceCode(serviceCode)
                .map(mapper::toDto)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + serviceCode));
    }

    @Transactional(readOnly = true)
    public List<ServiceDefinitionDto> listByStatus(ServiceStatus status) {
        return repository.findByStatus(status).stream()
                .map(mapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceDefinitionDto> listAll() {
        return repository.findAll().stream()
                .map(mapper::toDto)
                .toList();
    }

    public ServiceDefinitionDto update(UUID id, UpdateServiceDefinitionRequest request) {
        ServiceDefinition entity = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + id));
        mapper.updateEntity(request, entity);
        entity = repository.save(entity);
        log.info("Updated ServiceDefinition: {}", entity.getId());
        return mapper.toDto(entity);
    }

    public ServiceDefinitionDto publish(UUID id) {
        ServiceDefinition entity = repository.findByIdWithDetails(id)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + id));
        // Snapshot before publish
        versioningService.createSnapshot(entity, "Published v" + (entity.getVersionNumber() + 1));

        entity.publish();
        entity = repository.save(entity);

        // Outbox event for Kafka
        try {
            String payload = objectMapper.writeValueAsString(
                    java.util.Map.of(
                            "eventType", "MetadataPublishedEvent",
                            "serviceDefinitionId", entity.getId().toString(),
                            "versionNumber", entity.getVersionNumber(),
                            "serviceCode", entity.getServiceCode()
                    )
            );
            outboxRepository.save(OutboxEvent.builder()
                    .aggregateType("ServiceDefinition")
                    .aggregateId(entity.getId().toString())
                    .eventType("MetadataPublishedEvent")
                    .topic("metadata.service_definition.published")
                    .payload(payload)
                    .build());
        } catch (Exception e) {
            log.error("Failed to create outbox event for metadata publish", e);
        }

        log.info("Published ServiceDefinition: {} v{}", entity.getServiceCode(), entity.getVersionNumber());
        return mapper.toDto(entity);
    }

    public ServiceDefinitionDto cloneService(UUID id) {
        ServiceDefinition source = repository.findByIdWithDetails(id)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + id));

        ServiceDefinition clone = ServiceDefinition.builder()
                .serviceCode(source.getServiceCode() + "_CLONE_" + System.currentTimeMillis())
                .nameEn(source.getNameEn() + " (Copy)")
                .nameAr(source.getNameAr() + " (نسخة)")
                .descriptionEn(source.getDescriptionEn())
                .descriptionAr(source.getDescriptionAr())
                .category(source.getCategory())
                .build();
        clone = repository.save(clone);

        for (var field : source.getFields()) {
            var newField = FieldDefinition.builder()
                    .fieldKey(field.getFieldKey())
                    .labelEn(field.getLabelEn())
                    .labelAr(field.getLabelAr())
                    .fieldType(field.getFieldType())
                    .required(field.isRequired())
                    .displayOrder(field.getDisplayOrder())
                    .placeholderEn(field.getPlaceholderEn())
                    .placeholderAr(field.getPlaceholderAr())
                    .validationRegex(field.getValidationRegex())
                    .minLength(field.getMinLength())
                    .maxLength(field.getMaxLength())
                    .optionsJson(field.getOptionsJson())
                    .conditionJson(field.getConditionJson())
                    .build();
            clone.addField(newField);
        }
        for (var doc : source.getDocuments()) {
            var newDoc = DocumentDefinition.builder()
                    .documentCode(doc.getDocumentCode())
                    .nameEn(doc.getNameEn())
                    .nameAr(doc.getNameAr())
                    .required(doc.isRequired())
                    .allowedMimeTypes(doc.getAllowedMimeTypes())
                    .maxSizeBytes(doc.getMaxSizeBytes())
                    .ocrEnabled(doc.isOcrEnabled())
                    .build();
            clone.addDocument(newDoc);
        }
        for (var fee : source.getFees()) {
            var newFee = FeeDefinition.builder()
                    .feeCode(fee.getFeeCode())
                    .nameEn(fee.getNameEn())
                    .nameAr(fee.getNameAr())
                    .amount(fee.getAmount())
                    .currency(fee.getCurrency())
                    .mandatory(fee.isMandatory())
                    .build();
            clone.addFee(newFee);
        }

        clone = repository.save(clone);
        log.info("Cloned ServiceDefinition {} -> {}", source.getId(), clone.getId());
        return mapper.toDto(clone);
    }

    public ServiceDefinitionDto deprecate(UUID id) {
        ServiceDefinition entity = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + id));
        if (entity.getStatus() != ServiceStatus.PUBLISHED) {
            throw new IllegalStateException("Can only deprecate PUBLISHED services, current: " + entity.getStatus());
        }
        entity.setStatus(ServiceStatus.DEPRECATED);
        entity = repository.save(entity);
        log.info("Deprecated ServiceDefinition: {}", entity.getId());
        return mapper.toDto(entity);
    }

    public void delete(UUID id) {
        if (!repository.existsById(id)) {
            throw new EntityNotFoundException("ServiceDefinition not found: " + id);
        }
        repository.deleteById(id);
        log.info("Deleted ServiceDefinition: {}", id);
    }
}
