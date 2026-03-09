package com.eservices.audit.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditVerificationResult {

    private boolean valid;
    private int totalEntries;
    private int verifiedEntries;
    private String brokenAtEntryId;
    private String message;
}
