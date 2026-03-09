package com.eservices.metadata.application.dto;

import java.time.Instant;
import java.util.UUID;

public record ServiceVersionSnapshotDto(
        UUID id,
        UUID serviceDefinitionId,
        int versionNumber,
        String snapshotJson,
        String changeSummary,
        String createdBy,
        Instant createdAt
) {}
