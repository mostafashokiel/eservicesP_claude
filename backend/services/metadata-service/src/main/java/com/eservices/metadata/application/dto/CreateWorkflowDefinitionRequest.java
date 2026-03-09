package com.eservices.metadata.application.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateWorkflowDefinitionRequest {
    @NotBlank private String workflowCode;
    @NotBlank private String nameEn;
    @NotBlank private String nameAr;
    private String descriptionEn;
    private String descriptionAr;
    private String bpmnXml;
}
