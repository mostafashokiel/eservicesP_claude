package com.eservices.casemanagement.application.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateNoteRequest {
    @NotBlank private String content;
    private String visibility;
    private UUID authorId;
    private String authorName;
}
