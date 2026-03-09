package com.eservices.metadata.application.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReviewFeeChangeRequest {
    @NotNull private Boolean approved;
    private String reviewComment;
    private String reviewedBy;
}
