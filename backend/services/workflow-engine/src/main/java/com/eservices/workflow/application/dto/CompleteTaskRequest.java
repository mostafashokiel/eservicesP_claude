package com.eservices.workflow.application.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompleteTaskRequest {
    @NotBlank
    private String assignee;

    @NotBlank
    private String outcome;

    private Map<String, Object> variables;
}
