package com.eservices.metadata.application.dto;

import java.time.Instant;
import java.util.UUID;

public record ServiceAddonLinkDto(
        UUID id,
        UUID parentServiceId,
        UUID addonServiceId,
        String addonServiceNameEn,
        String addonServiceNameAr,
        String addonServiceCode,
        String linkType,
        int displayOrder,
        boolean mandatory,
        Instant createdAt
) {}
