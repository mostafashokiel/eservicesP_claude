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
public class WorkflowCompletedEvent {
    private UUID workflowInstanceId;
    private UUID caseId;
    private String processInstanceId;
    private String outcome;
}
