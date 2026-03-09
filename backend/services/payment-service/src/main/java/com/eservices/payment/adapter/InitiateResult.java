package com.eservices.payment.adapter;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class InitiateResult {
    private boolean success;
    private String gatewayTransactionId;
    private String redirectUrl;
    private String errorMessage;
}
