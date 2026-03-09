package com.eservices.casemanagement.domain.model;

import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

public enum CaseStatus {
    DRAFT,
    SUBMITTED,
    UNDER_REVIEW,
    APPROVED,
    REJECTED,
    RETURNED,
    CANCELLED;

    private static final Map<CaseStatus, Set<CaseStatus>> VALID_TRANSITIONS = Map.of(
            DRAFT, EnumSet.of(SUBMITTED, CANCELLED),
            SUBMITTED, EnumSet.of(UNDER_REVIEW, CANCELLED),
            UNDER_REVIEW, EnumSet.of(APPROVED, REJECTED, RETURNED),
            RETURNED, EnumSet.of(SUBMITTED, CANCELLED)
    );

    public boolean canTransitionTo(CaseStatus target) {
        Set<CaseStatus> allowed = VALID_TRANSITIONS.get(this);
        return allowed != null && allowed.contains(target);
    }
}
