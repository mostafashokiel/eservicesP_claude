package com.eservices.metadata.application.service;

import com.eservices.metadata.application.dto.ServiceVersionSnapshotDto;
import com.eservices.metadata.application.mapper.ServiceDefinitionMapper;
import com.eservices.metadata.domain.model.*;
import com.eservices.metadata.domain.repository.*;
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
public class VersioningService {

    private final ServiceDefinitionRepository serviceRepository;
    private final ServiceVersionSnapshotRepository snapshotRepository;
    private final FieldDefinitionRepository fieldRepository;
    private final ServiceDefinitionMapper mapper;
    private final ObjectMapper objectMapper;

    public void createSnapshot(ServiceDefinition entity, String changeSummary) {
        try {
            var dto = mapper.toDto(entity);
            String json = objectMapper.writeValueAsString(dto);
            ServiceVersionSnapshot snapshot = ServiceVersionSnapshot.builder()
                    .serviceDefinition(entity)
                    .versionNumber(entity.getVersionNumber())
                    .snapshotJson(json)
                    .changeSummary(changeSummary)
                    .createdBy("admin")
                    .build();
            snapshotRepository.save(snapshot);
            log.info("Created version snapshot v{} for service {}", entity.getVersionNumber(), entity.getId());
        } catch (Exception e) {
            log.error("Failed to create version snapshot for service {}", entity.getId(), e);
        }
    }

    @Transactional(readOnly = true)
    public List<ServiceVersionSnapshotDto> listVersions(UUID serviceId) {
        if (!serviceRepository.existsById(serviceId)) {
            throw new EntityNotFoundException("ServiceDefinition not found: " + serviceId);
        }
        return snapshotRepository.findByServiceDefinitionIdOrderByVersionNumberDesc(serviceId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ServiceVersionSnapshotDto getVersion(UUID serviceId, int versionNumber) {
        return snapshotRepository.findByServiceDefinitionIdAndVersionNumber(serviceId, versionNumber)
                .map(this::toDto)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Version " + versionNumber + " not found for service " + serviceId));
    }

    public void rollback(UUID serviceId, int targetVersion) {
        ServiceDefinition service = serviceRepository.findByIdWithDetails(serviceId)
                .orElseThrow(() -> new EntityNotFoundException("ServiceDefinition not found: " + serviceId));

        ServiceVersionSnapshot snapshot = snapshotRepository
                .findByServiceDefinitionIdAndVersionNumber(serviceId, targetVersion)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Version " + targetVersion + " not found for service " + serviceId));

        // Create a snapshot of current state before rollback
        createSnapshot(service, "Auto-snapshot before rollback to v" + targetVersion);

        try {
            var savedDto = objectMapper.readValue(snapshot.getSnapshotJson(),
                    com.eservices.metadata.application.dto.ServiceDefinitionDto.class);

            // Restore basic fields
            service.setNameEn(savedDto.nameEn());
            service.setNameAr(savedDto.nameAr());
            service.setDescriptionEn(savedDto.descriptionEn());
            service.setDescriptionAr(savedDto.descriptionAr());
            service.setCategory(savedDto.category());
            service.setStatus(ServiceStatus.DRAFT);
            service.setVersionNumber(service.getVersionNumber() + 1);

            // Clear and rebuild fields
            service.getFields().clear();
            if (savedDto.fields() != null) {
                for (var fieldDto : savedDto.fields()) {
                    FieldDefinition field = FieldDefinition.builder()
                            .fieldKey(fieldDto.fieldKey())
                            .labelEn(fieldDto.labelEn())
                            .labelAr(fieldDto.labelAr())
                            .fieldType(fieldDto.fieldType())
                            .required(fieldDto.required())
                            .displayOrder(fieldDto.displayOrder())
                            .placeholderEn(fieldDto.placeholderEn())
                            .placeholderAr(fieldDto.placeholderAr())
                            .validationRegex(fieldDto.validationRegex())
                            .minLength(fieldDto.minLength())
                            .maxLength(fieldDto.maxLength())
                            .optionsJson(fieldDto.optionsJson())
                            .conditionJson(fieldDto.conditionJson())
                            .build();
                    service.addField(field);
                }
            }

            // Clear and rebuild documents
            service.getDocuments().clear();
            if (savedDto.documents() != null) {
                for (var docDto : savedDto.documents()) {
                    DocumentDefinition doc = DocumentDefinition.builder()
                            .documentCode(docDto.documentCode())
                            .nameEn(docDto.nameEn())
                            .nameAr(docDto.nameAr())
                            .required(docDto.required())
                            .allowedMimeTypes(docDto.allowedMimeTypes())
                            .maxSizeBytes(docDto.maxSizeBytes())
                            .ocrEnabled(docDto.ocrEnabled())
                            .build();
                    service.addDocument(doc);
                }
            }

            // Clear and rebuild fees
            service.getFees().clear();
            if (savedDto.fees() != null) {
                for (var feeDto : savedDto.fees()) {
                    FeeDefinition fee = FeeDefinition.builder()
                            .feeCode(feeDto.feeCode())
                            .nameEn(feeDto.nameEn())
                            .nameAr(feeDto.nameAr())
                            .amount(feeDto.amount())
                            .currency(feeDto.currency())
                            .mandatory(feeDto.mandatory())
                            .build();
                    service.addFee(fee);
                }
            }

            serviceRepository.save(service);
            log.info("Rolled back service {} to version {}", serviceId, targetVersion);
        } catch (Exception e) {
            throw new RuntimeException("Failed to rollback service " + serviceId + " to version " + targetVersion, e);
        }
    }

    private ServiceVersionSnapshotDto toDto(ServiceVersionSnapshot entity) {
        return new ServiceVersionSnapshotDto(
                entity.getId(),
                entity.getServiceDefinition().getId(),
                entity.getVersionNumber(),
                entity.getSnapshotJson(),
                entity.getChangeSummary(),
                entity.getCreatedBy(),
                entity.getCreatedAt()
        );
    }
}
