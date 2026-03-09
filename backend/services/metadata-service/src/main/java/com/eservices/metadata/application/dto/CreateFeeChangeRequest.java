package com.eservices.metadata.application.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class CreateFeeChangeRequest {
    @NotNull private UUID feeDefinitionId;
    @NotNull @Positive private BigDecimal proposedAmount;
    private String justification;
}
