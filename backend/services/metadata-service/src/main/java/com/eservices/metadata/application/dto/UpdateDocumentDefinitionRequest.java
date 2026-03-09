package com.eservices.metadata.application.dto;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateDocumentDefinitionRequest {

    @Size(max = 200, message = "English name must not exceed 200 characters")
    private String nameEn;

    @Size(max = 200, message = "Arabic name must not exceed 200 characters")
    private String nameAr;

    private Boolean required;

    private String allowedMimeTypes;

    private Long maxSizeBytes;

    private Boolean ocrEnabled;
}
