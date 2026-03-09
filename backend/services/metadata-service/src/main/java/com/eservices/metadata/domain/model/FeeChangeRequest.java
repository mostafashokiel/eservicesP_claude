package com.eservices.metadata.domain.model;

import com.eservices.common.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "fee_change_request", schema = "schema_metadata")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FeeChangeRequest extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fee_definition_id", nullable = false)
    private FeeDefinition feeDefinition;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_definition_id", nullable = false)
    private ServiceDefinition serviceDefinition;

    @Column(name = "requested_by", nullable = false)
    @Builder.Default
    private String requestedBy = "admin";

    @Column(name = "current_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal currentAmount;

    @Column(name = "proposed_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal proposedAmount;

    @Column(name = "justification")
    private String justification;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private ApprovalStatus status = ApprovalStatus.PENDING;

    @Column(name = "reviewed_by")
    private String reviewedBy;

    @Column(name = "review_comment")
    private String reviewComment;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    public void approve(String reviewer, String comment) {
        this.status = ApprovalStatus.APPROVED;
        this.reviewedBy = reviewer;
        this.reviewComment = comment;
        this.reviewedAt = Instant.now();
    }

    public void reject(String reviewer, String comment) {
        this.status = ApprovalStatus.REJECTED;
        this.reviewedBy = reviewer;
        this.reviewComment = comment;
        this.reviewedAt = Instant.now();
    }
}
