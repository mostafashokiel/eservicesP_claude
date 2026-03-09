package com.eservices.metadata.application.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record FeeDefinitionDto(
        UUID id,
        String feeCode,
        String nameEn,
        String nameAr,
        BigDecimal amount,
        String currency,
        boolean mandatory
) {}
