package com.eservices.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DeliveryLogDto {
    private UUID id;
    private int attemptNumber;
    private String provider;
    private String status;
    private String providerMessageId;
    private String providerResponse;
    private String errorMessage;
    private Instant createdAt;
}
