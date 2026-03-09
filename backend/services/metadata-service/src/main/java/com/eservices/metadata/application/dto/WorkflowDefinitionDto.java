package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.ServiceStatus;

import java.time.Instant;
import java.util.UUID;

public record WorkflowDefinitionDto(
        UUID id,
        String workflowCode,
        String nameEn,
        String nameAr,
        String descriptionEn,
        String descriptionAr,
        String bpmnXml,
        ServiceStatus status,
        Instant createdAt,
        Instant updatedAt
) {}
