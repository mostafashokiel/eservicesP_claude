package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.NotificationChannel;

import java.time.Instant;
import java.util.UUID;

public record NotificationTemplateDto(
        UUID id,
        String templateCode,
        String nameEn,
        String nameAr,
        NotificationChannel channel,
        String subjectEn,
        String subjectAr,
        String bodyEn,
        String bodyAr,
        String triggerEvent,
        boolean active,
        Instant createdAt,
        Instant updatedAt
) {}
