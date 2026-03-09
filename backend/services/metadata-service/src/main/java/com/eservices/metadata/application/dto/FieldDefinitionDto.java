package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.FieldType;

import java.util.UUID;

public record FieldDefinitionDto(
        UUID id,
        String fieldKey,
        String labelEn,
        String labelAr,
        FieldType fieldType,
        boolean required,
        int displayOrder,
        String placeholderEn,
        String placeholderAr,
        String validationRegex,
        Integer minLength,
        Integer maxLength,
        String optionsJson,
        String conditionJson
) {}
