package com.eservices.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class NotificationDto {
    private UUID id;
    private UUID templateId;
    private String channel;
    private String status;
    private String recipient;
    private String subject;
    private String body;
    private String language;
    private String referenceType;
    private String referenceId;
    private Map<String, String> metadata;
    private int maxRetries;
    private int retryCount;
    private Instant sentAt;
    private Instant createdAt;
    private List<DeliveryLogDto> deliveryLogs;
}
