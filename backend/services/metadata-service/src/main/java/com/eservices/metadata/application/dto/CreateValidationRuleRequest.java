package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.RuleType;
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
public class CreateValidationRuleRequest {

    @NotNull(message = "Rule type is required")
    private RuleType ruleType;

    private String ruleValue;

    @NotBlank(message = "English error message is required")
    private String errorMessageEn;

    @NotBlank(message = "Arabic error message is required")
    private String errorMessageAr;

    @Builder.Default
    private boolean active = true;
}
