package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.NotificationChannel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateNotificationTemplateRequest {
    @NotBlank private String templateCode;
    @NotBlank private String nameEn;
    @NotBlank private String nameAr;
    @NotNull private NotificationChannel channel;
    private String subjectEn;
    private String subjectAr;
    @NotBlank private String bodyEn;
    @NotBlank private String bodyAr;
    private String triggerEvent;
}
