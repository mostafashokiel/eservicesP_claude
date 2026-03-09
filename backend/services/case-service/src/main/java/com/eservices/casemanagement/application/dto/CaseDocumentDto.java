package com.eservices.casemanagement.application.dto;

import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CaseDocumentDto {
    private UUID id;
    private String documentName;
    private String documentType;
    private String fileReference;
    private Long fileSize;
    private String mimeType;
    private UUID uploadedBy;
    private Instant createdAt;
}
