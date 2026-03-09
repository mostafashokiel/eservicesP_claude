package com.eservices.sdui.infrastructure.client.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeDefinitionResponse {
    private Long id;
    private String feeCode;
    private String nameEn;
    private String nameAr;
    private BigDecimal amount;
    private String currency;
    private boolean mandatory;
}
