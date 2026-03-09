package com.eservices.payment.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class InitiatePaymentRequest {
    @NotNull
    private UUID caseId;

    @Min(1)
    private long amountFils;

    @Builder.Default
    private String currency = "AED";

    private String payerName;
    private String payerEmail;
    private String payerPhone;
    private String description;
}
