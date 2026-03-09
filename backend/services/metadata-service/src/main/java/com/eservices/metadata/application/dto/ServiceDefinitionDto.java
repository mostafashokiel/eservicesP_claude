package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.ServiceStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ServiceDefinitionDto(
        UUID id,
        String serviceCode,
        String nameEn,
        String nameAr,
        String descriptionEn,
        String descriptionAr,
        String category,
        int versionNumber,
        ServiceStatus status,
        Instant createdAt,
        Instant updatedAt,
        List<FieldDefinitionDto> fields,
        List<DocumentDefinitionDto> documents,
        List<FeeDefinitionDto> fees
) {}
