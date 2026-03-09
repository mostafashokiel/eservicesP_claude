package com.eservices.payment.adapter;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class StatusResult {
    private String status;
    private String gatewayTransactionId;
    private String paymentMethod;
    private String responseMessage;
}
