package com.eservices.casemanagement.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateCaseRequest {
    @NotNull private UUID serviceDefinitionId;
    @NotBlank private String serviceNameEn;
    private String serviceNameAr;
    @NotNull private UUID applicantId;
    @NotBlank private String applicantName;
    private String applicantEmail;
    private String applicantPhone;
    private String formData;
    private String priority;
    private boolean submitImmediately;
}
