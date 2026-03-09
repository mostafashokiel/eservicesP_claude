package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.FieldType;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateFieldDefinitionRequest {

    @Size(max = 200, message = "English label must not exceed 200 characters")
    private String labelEn;

    @Size(max = 200, message = "Arabic label must not exceed 200 characters")
    private String labelAr;

    private FieldType fieldType;

    private Boolean required;

    private Integer displayOrder;

    private String placeholderEn;

    private String placeholderAr;

    private String validationRegex;

    private Integer minLength;

    private Integer maxLength;

    private String optionsJson;

    private String conditionJson;
}
