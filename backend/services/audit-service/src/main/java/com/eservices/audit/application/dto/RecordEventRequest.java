package com.eservices.audit.application.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecordEventRequest {

    @NotBlank(message = "Event ID is required")
    private String eventId;

    @NotBlank(message = "Event type is required")
    private String eventType;

    @NotBlank(message = "Domain is required")
    private String domain;

    private String resourceId;
    private String resourceType;
    private String actorId;
    private String actorRole;

    @NotBlank(message = "Action type is required")
    private String actionType;

    private String beforeSnapshot;
    private String afterSnapshot;
}
