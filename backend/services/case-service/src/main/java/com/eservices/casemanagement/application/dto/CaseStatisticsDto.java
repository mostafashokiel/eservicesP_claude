package com.eservices.casemanagement.application.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CaseStatisticsDto {
    private long draft;
    private long submitted;
    private long underReview;
    private long approved;
    private long rejected;
    private long returned;
    private long cancelled;
    private long total;
}
