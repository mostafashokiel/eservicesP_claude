package com.eservices.payment.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PaymentTransactionDto {
    private UUID id;
    private UUID caseId;
    private String referenceNumber;
    private long amountFils;
    private double amountMajor;
    private String currency;
    private String status;
    private String paymentMethod;
    private String gatewayProvider;
    private String gatewayTransactionId;
    private String gatewayRedirectUrl;
    private String payerName;
    private String payerEmail;
    private String description;
    private Instant initiatedAt;
    private Instant completedAt;
    private Instant failedAt;
    private boolean reconciled;
    private Instant createdAt;
}
