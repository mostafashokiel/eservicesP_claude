package com.eservices.casemanagement.domain.model;

import com.eservices.common.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "case_assignment", schema = "schema_case")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CaseAssignment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "case_id", nullable = false)
    private CaseApplication caseApplication;

    @Column(name = "officer_id", nullable = false)
    private UUID officerId;

    @Column(name = "officer_name", nullable = false)
    private String officerName;

    @Column(name = "assigned_at", nullable = false)
    private Instant assignedAt;

    @Column(name = "unassigned_at")
    private Instant unassignedAt;

    @Column(name = "active", nullable = false)
    private boolean active;

    public void unassign() {
        this.active = false;
        this.unassignedAt = Instant.now();
    }
}
