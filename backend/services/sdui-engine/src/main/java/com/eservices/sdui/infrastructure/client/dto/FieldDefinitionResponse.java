package com.eservices.sdui.infrastructure.client.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FieldDefinitionResponse {
    private Long id;
    private String fieldKey;
    private String labelEn;
    private String labelAr;
    private String fieldType;
    private boolean required;
    private int displayOrder;
    private String placeholderEn;
    private String placeholderAr;
    private String validationRegex;
    private Integer minLength;
    private Integer maxLength;
    private String optionsJson;
    private String conditionJson;
}
