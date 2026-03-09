package com.eservices.workflow.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateWorkflowDefinitionRequest {
    @NotNull
    private UUID serviceDefinitionId;

    @NotBlank
    private String name;

    private String description;

    @NotBlank
    private String bpmnXml;

    private String versionTag;
}
