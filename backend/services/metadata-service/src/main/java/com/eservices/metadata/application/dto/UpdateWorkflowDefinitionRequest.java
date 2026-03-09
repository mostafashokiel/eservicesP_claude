package com.eservices.metadata.application.dto;

import lombok.Data;

@Data
public class UpdateWorkflowDefinitionRequest {
    private String nameEn;
    private String nameAr;
    private String descriptionEn;
    private String descriptionAr;
    private String bpmnXml;
}
