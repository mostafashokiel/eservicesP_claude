package com.eservices.workflow.domain.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowDeployedEvent {
    private UUID workflowDefinitionId;
    private String processDefinitionKey;
    private UUID serviceDefinitionId;
    private String deploymentId;
}
