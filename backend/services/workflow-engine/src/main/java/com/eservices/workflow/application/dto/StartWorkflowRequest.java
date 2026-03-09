package com.eservices.workflow.application.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StartWorkflowRequest {
    @NotNull
    private UUID workflowDefinitionId;

    @NotNull
    private UUID caseId;

    @NotNull
    private UUID serviceDefinitionId;

    @NotNull
    private UUID applicantId;

    private Map<String, Object> variables;
}
