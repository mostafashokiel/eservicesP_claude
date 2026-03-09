package com.eservices.casemanagement.application.dto;

import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CaseApplicationDto {
    private UUID id;
    private String referenceNumber;
    private UUID serviceDefinitionId;
    private String serviceNameEn;
    private String serviceNameAr;
    private UUID applicantId;
    private String applicantName;
    private String applicantEmail;
    private String applicantPhone;
    private String status;
    private String formData;
    private Instant submittedAt;
    private Instant decidedAt;
    private String decisionReason;
    private String priority;
    private Instant createdAt;
    private Instant updatedAt;
    private List<CaseStatusHistoryDto> statusHistory;
    private List<CaseDocumentDto> documents;
    private List<CaseNoteDto> notes;
    private List<CaseAssignmentDto> assignments;
}
