package com.eservices.audit.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditStatsDto {

    private Map<String, Long> byDomain;
    private Map<String, Long> byAction;
    private long totalEntries;
}
