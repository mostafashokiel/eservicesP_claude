package com.eservices.metadata.application.dto;

import com.eservices.metadata.domain.model.NotificationChannel;
import lombok.Data;

@Data
public class UpdateNotificationTemplateRequest {
    private String nameEn;
    private String nameAr;
    private NotificationChannel channel;
    private String subjectEn;
    private String subjectAr;
    private String bodyEn;
    private String bodyAr;
    private String triggerEvent;
    private Boolean active;
}
