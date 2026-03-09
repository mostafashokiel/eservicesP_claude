package com.eservices.payment.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PaymentCallbackRequest {
    private String gatewayTransactionId;
    private String referenceNumber;
    private String status;
    private String paymentMethod;
    private String responseCode;
    private String responseMessage;
}
