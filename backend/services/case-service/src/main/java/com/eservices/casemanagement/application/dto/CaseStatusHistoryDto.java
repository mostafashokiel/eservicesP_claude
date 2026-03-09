package com.eservices.casemanagement.application.dto;

import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CaseStatusHistoryDto {
    private UUID id;
    private String fromStatus;
    private String toStatus;
    private UUID changedBy;
    private String changedByName;
    private String reason;
    private Instant createdAt;
}
