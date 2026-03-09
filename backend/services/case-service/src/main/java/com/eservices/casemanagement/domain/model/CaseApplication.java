package com.eservices.casemanagement.domain.model;

import com.eservices.common.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "case_application", schema = "schema_case")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CaseApplication extends BaseEntity {

    @Column(name = "reference_number", nullable = false, unique = true)
    private String referenceNumber;

    @Column(name = "service_definition_id", nullable = false)
    private UUID serviceDefinitionId;

    @Column(name = "service_name_en", nullable = false)
    private String serviceNameEn;

    @Column(name = "service_name_ar")
    private String serviceNameAr;

    @Column(name = "applicant_id", nullable = false)
    private UUID applicantId;

    @Column(name = "applicant_name", nullable = false)
    private String applicantName;

    @Column(name = "applicant_email")
    private String applicantEmail;

    @Column(name = "applicant_phone")
    private String applicantPhone;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private CaseStatus status;

    @Column(name = "form_data", columnDefinition = "jsonb")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    private String formData;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @Column(name = "decided_at")
    private Instant decidedAt;

    @Column(name = "decision_reason")
    private String decisionReason;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false)
    private CasePriority priority;

    @OneToMany(mappedBy = "caseApplication", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<CaseStatusHistory> statusHistory = new ArrayList<>();

    @OneToMany(mappedBy = "caseApplication", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<CaseDocument> documents = new ArrayList<>();

    @OneToMany(mappedBy = "caseApplication", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<CaseNote> notes = new ArrayList<>();

    @OneToMany(mappedBy = "caseApplication", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<CaseAssignment> assignments = new ArrayList<>();

    public void transitionTo(CaseStatus target, UUID actorId, String actorName, String reason) {
        if (!this.status.canTransitionTo(target)) {
            throw new IllegalStateException(
                    "Cannot transition from " + this.status + " to " + target);
        }

        CaseStatusHistory history = new CaseStatusHistory();
        history.setCaseApplication(this);
        history.setFromStatus(this.status);
        history.setToStatus(target);
        history.setChangedBy(actorId);
        history.setChangedByName(actorName);
        history.setReason(reason);
        this.statusHistory.add(history);

        this.status = target;

        if (target == CaseStatus.SUBMITTED) {
            this.submittedAt = Instant.now();
        }
        if (target == CaseStatus.APPROVED || target == CaseStatus.REJECTED) {
            this.decidedAt = Instant.now();
            this.decisionReason = reason;
        }
    }

    public void submit(UUID actorId, String actorName) {
        transitionTo(CaseStatus.SUBMITTED, actorId, actorName, "Application submitted");
    }
}
