package com.eservices.audit.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditSearchRequest {

    private String domain;
    private String resourceId;
    private String actorId;
    private String actionType;
    private Instant startDate;
    private Instant endDate;
}
