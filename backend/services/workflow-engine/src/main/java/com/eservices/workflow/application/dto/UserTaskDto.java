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
public class UserTaskDto {
    private UUID id;
    private String taskId;
    private String processInstanceId;
    private UUID workflowInstanceId;
    private String taskName;
    private String taskDefinitionKey;
    private String candidateGroup;
    private String assignee;
    private String status;
    private Instant dueDate;
    private Instant claimedAt;
    private Instant completedAt;
    private Instant createdAt;
}
