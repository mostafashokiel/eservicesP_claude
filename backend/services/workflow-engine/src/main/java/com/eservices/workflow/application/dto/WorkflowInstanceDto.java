package com.eservices.workflow.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowInstanceDto {
    private UUID id;
    private UUID workflowDefinitionId;
    private UUID caseId;
    private String processInstanceId;
    private UUID serviceDefinitionId;
    private UUID applicantId;
    private String status;
    private Instant startedAt;
    private Instant completedAt;
    private Instant createdAt;
}
