package com.eservices.metadata.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateDocumentDefinitionRequest {

    @NotBlank(message = "Document code is required")
    @Size(max = 50, message = "Document code must not exceed 50 characters")
    private String documentCode;

    @NotBlank(message = "English name is required")
    @Size(max = 200, message = "English name must not exceed 200 characters")
    private String nameEn;

    @NotBlank(message = "Arabic name is required")
    @Size(max = 200, message = "Arabic name must not exceed 200 characters")
    private String nameAr;

    @Builder.Default
    private boolean required = true;

    @Builder.Default
    private String allowedMimeTypes = "application/pdf,image/jpeg,image/png";

    @Builder.Default
    private long maxSizeBytes = 10485760L;

    @Builder.Default
    private boolean ocrEnabled = false;
}
