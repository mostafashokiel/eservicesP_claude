package com.eservices.casemanagement.domain.repository;

import com.eservices.casemanagement.domain.model.CaseApplication;
import com.eservices.casemanagement.domain.model.CaseStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CaseApplicationRepository extends JpaRepository<CaseApplication, UUID> {

    Optional<CaseApplication> findByReferenceNumber(String referenceNumber);

    Page<CaseApplication> findByStatus(CaseStatus status, Pageable pageable);

    Page<CaseApplication> findByApplicantId(UUID applicantId, Pageable pageable);

    Page<CaseApplication> findByServiceDefinitionId(UUID serviceDefinitionId, Pageable pageable);

    @Query("SELECT c FROM CaseApplication c WHERE " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:applicantId IS NULL OR c.applicantId = :applicantId) AND " +
           "(:serviceId IS NULL OR c.serviceDefinitionId = :serviceId)")
    Page<CaseApplication> findWithFilters(
            @Param("status") CaseStatus status,
            @Param("applicantId") UUID applicantId,
            @Param("serviceId") UUID serviceId,
            Pageable pageable);

    @Query("SELECT c FROM CaseApplication c JOIN c.assignments a " +
           "WHERE a.officerId = :officerId AND a.active = true")
    Page<CaseApplication> findByAssignedOfficer(@Param("officerId") UUID officerId, Pageable pageable);

    @Query("SELECT COUNT(c) FROM CaseApplication c WHERE c.status = :status")
    long countByStatus(@Param("status") CaseStatus status);

    @Query("SELECT MAX(c.referenceNumber) FROM CaseApplication c WHERE c.referenceNumber LIKE :prefix%")
    Optional<String> findMaxReferenceNumberByPrefix(@Param("prefix") String prefix);
}
