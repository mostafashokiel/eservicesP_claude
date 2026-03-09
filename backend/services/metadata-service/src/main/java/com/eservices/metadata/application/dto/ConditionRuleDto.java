package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.ConditionAction;
import com.eservices.metadata.domain.model.ConditionOperator;

import java.util.UUID;

public record ConditionRuleDto(
        UUID id,
        UUID fieldDefinitionId,
        String sourceFieldKey,
        ConditionOperator operator,
        String expectedValue,
        ConditionAction action
) {}
