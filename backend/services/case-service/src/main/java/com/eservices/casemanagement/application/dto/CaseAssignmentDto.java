package com.eservices.casemanagement.application.dto;

import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CaseAssignmentDto {
    private UUID id;
    private UUID officerId;
    private String officerName;
    private Instant assignedAt;
    private Instant unassignedAt;
    private boolean active;
}
