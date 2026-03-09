package com.eservices.metadata.application.dto;

import java.util.UUID;

public record DocumentDefinitionDto(
        UUID id,
        String documentCode,
        String nameEn,
        String nameAr,
        boolean required,
        String allowedMimeTypes,
        long maxSizeBytes,
        boolean ocrEnabled
) {}
