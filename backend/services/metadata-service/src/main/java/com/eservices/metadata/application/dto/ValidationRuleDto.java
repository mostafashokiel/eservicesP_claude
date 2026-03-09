package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.RuleType;

import java.util.UUID;

public record ValidationRuleDto(
        UUID id,
        UUID fieldDefinitionId,
        RuleType ruleType,
        String ruleValue,
        String errorMessageEn,
        String errorMessageAr,
        boolean active
) {}
