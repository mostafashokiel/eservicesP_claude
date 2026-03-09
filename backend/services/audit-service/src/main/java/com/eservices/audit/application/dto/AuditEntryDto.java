package com.eservices.audit.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditEntryDto {

    private UUID id;
    private String eventId;
    private String eventType;
    private String domain;
    private String resourceId;
    private String resourceType;
    private String actorId;
    private String actorRole;
    private String actionType;
    private String beforeSnapshot;
    private String afterSnapshot;
    private String previousHash;
    private String entryHash;
    private Instant occurredAt;
    private Instant indexedAt;
}
