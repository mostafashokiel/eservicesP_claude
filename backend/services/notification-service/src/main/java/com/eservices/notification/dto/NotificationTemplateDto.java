package com.eservices.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class NotificationTemplateDto {
    private UUID id;
    private String templateCode;
    private String channel;
    private String subjectEn;
    private String subjectAr;
    private String bodyEn;
    private String bodyAr;
    private boolean active;
    private Instant createdAt;
}
