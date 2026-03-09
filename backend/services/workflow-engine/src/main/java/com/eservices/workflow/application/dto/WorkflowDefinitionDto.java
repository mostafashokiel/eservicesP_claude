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
public class WorkflowDefinitionDto {
    private UUID id;
    private UUID serviceDefinitionId;
    private String name;
    private String description;
    private String versionTag;
    private String status;
    private String processDefinitionKey;
    private String deploymentId;
    private Instant createdAt;
    private Instant updatedAt;
}
