package com.eservices.casemanagement.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransitionRequest {
    @NotBlank private String targetStatus;
    @NotNull private UUID actorId;
    @NotBlank private String actorName;
    private String reason;
}
