package com.eservices.sdui.infrastructure.client.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceDefinitionResponse {
    private Long id;
    private String serviceCode;
    private String nameEn;
    private String nameAr;
    private int versionNumber;
    private String status;
    private List<FieldDefinitionResponse> fields;
    private List<DocumentDefinitionResponse> documents;
    private List<FeeDefinitionResponse> fees;
}
