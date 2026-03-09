package com.eservices.audit.domain.specification;

import com.eservices.audit.application.dto.AuditSearchRequest;
import com.eservices.audit.domain.model.AuditEntry;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class AuditEntrySpecification {

    private AuditEntrySpecification() {
    }

    public static Specification<AuditEntry> fromSearchRequest(AuditSearchRequest request) {
        return (Root<AuditEntry> root, CriteriaQuery<?> query, CriteriaBuilder cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (request.getDomain() != null && !request.getDomain().isBlank()) {
                predicates.add(cb.equal(root.get("domain"), request.getDomain()));
            }

            if (request.getResourceId() != null && !request.getResourceId().isBlank()) {
                predicates.add(cb.equal(root.get("resourceId"), request.getResourceId()));
            }

            if (request.getActorId() != null && !request.getActorId().isBlank()) {
                predicates.add(cb.equal(root.get("actorId"), request.getActorId()));
            }

            if (request.getActionType() != null && !request.getActionType().isBlank()) {
                predicates.add(cb.equal(root.get("actionType"), request.getActionType()));
            }

            if (request.getStartDate() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("occurredAt"), request.getStartDate()));
            }

            if (request.getEndDate() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("occurredAt"), request.getEndDate()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
