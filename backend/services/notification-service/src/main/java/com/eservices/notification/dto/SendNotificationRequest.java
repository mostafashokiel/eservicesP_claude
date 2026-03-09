package com.eservices.notification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SendNotificationRequest {
    @NotBlank
    private String templateCode;

    @NotNull
    private String channel;

    @NotBlank
    private String recipient;

    @Builder.Default
    private String language = "en";

    private String referenceType;
    private String referenceId;

    private Map<String, String> variables;
}
