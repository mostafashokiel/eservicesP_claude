package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.FieldType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateFieldDefinitionRequest {

    @NotBlank(message = "Field key is required")
    @Size(max = 100, message = "Field key must not exceed 100 characters")
    private String fieldKey;

    @NotBlank(message = "English label is required")
    @Size(max = 200, message = "English label must not exceed 200 characters")
    private String labelEn;

    @NotBlank(message = "Arabic label is required")
    @Size(max = 200, message = "Arabic label must not exceed 200 characters")
    private String labelAr;

    @NotNull(message = "Field type is required")
    private FieldType fieldType;

    @Builder.Default
    private boolean required = false;

    @Builder.Default
    private int displayOrder = 0;

    private String placeholderEn;

    private String placeholderAr;

    private String validationRegex;

    private Integer minLength;

    private Integer maxLength;

    private String optionsJson;

    private String conditionJson;
}
