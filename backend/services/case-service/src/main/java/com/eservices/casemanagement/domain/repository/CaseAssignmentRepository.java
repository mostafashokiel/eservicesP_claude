package com.eservices.casemanagement.domain.repository;

import com.eservices.casemanagement.domain.model.CaseAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CaseAssignmentRepository extends JpaRepository<CaseAssignment, UUID> {
    List<CaseAssignment> findByCaseApplicationIdAndActiveTrue(UUID caseId);
    List<CaseAssignment> findByOfficerIdAndActiveTrue(UUID officerId);
}
