package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.ApprovalStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record FeeChangeRequestDto(
        UUID id,
        UUID feeDefinitionId,
        UUID serviceDefinitionId,
        String feeNameEn,
        String feeCode,
        String requestedBy,
        BigDecimal currentAmount,
        BigDecimal proposedAmount,
        String justification,
        ApprovalStatus status,
        String reviewedBy,
        String reviewComment,
        Instant reviewedAt,
        Instant createdAt
) {}
