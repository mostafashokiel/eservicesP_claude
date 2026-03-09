package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.ConditionAction;
import com.eservices.metadata.domain.model.ConditionOperator;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateConditionRuleRequest {

    @NotBlank(message = "Source field key is required")
    private String sourceFieldKey;

    @NotNull(message = "Operator is required")
    private ConditionOperator operator;

    private String expectedValue;

    @NotNull(message = "Action is required")
    private ConditionAction action;
}
