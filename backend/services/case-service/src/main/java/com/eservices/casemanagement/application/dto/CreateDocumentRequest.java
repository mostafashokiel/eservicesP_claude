package com.eservices.casemanagement.application.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateDocumentRequest {
    @NotBlank private String documentName;
    private String documentType;
    private String fileReference;
    private Long fileSize;
    private String mimeType;
    private UUID uploadedBy;
}
