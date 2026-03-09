package com.eservices.casemanagement.application.dto;

import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CaseNoteDto {
    private UUID id;
    private String content;
    private String visibility;
    private UUID authorId;
    private String authorName;
    private Instant createdAt;
}
