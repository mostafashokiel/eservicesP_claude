package com.eservices.metadata.application.dto;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateFeeDefinitionRequest {

    @Size(max = 200, message = "English name must not exceed 200 characters")
    private String nameEn;

    @Size(max = 200, message = "Arabic name must not exceed 200 characters")
    private String nameAr;

    @Positive(message = "Amount must be positive")
    private BigDecimal amount;

    private String currency;

    private Boolean mandatory;
}
