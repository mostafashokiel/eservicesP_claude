package com.eservices.audit.domain.repository;

import com.eservices.audit.domain.model.AuditEntry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AuditEntryRepository extends JpaRepository<AuditEntry, UUID>,
        JpaSpecificationExecutor<AuditEntry> {

    List<AuditEntry> findByResourceIdOrderByOccurredAtAsc(String resourceId);

    Page<AuditEntry> findByDomain(String domain, Pageable pageable);

    Page<AuditEntry> findByActorId(String actorId, Pageable pageable);

    Page<AuditEntry> findByOccurredAtBetween(Instant start, Instant end, Pageable pageable);

    long countByDomain(String domain);

    long countByActionType(String actionType);

    @Query("SELECT a FROM AuditEntry a WHERE a.resourceId = :resourceId ORDER BY a.occurredAt DESC LIMIT 1")
    Optional<AuditEntry> findLatestByResourceId(@Param("resourceId") String resourceId);

    @Query("SELECT DISTINCT a.domain FROM AuditEntry a")
    List<String> findDistinctDomains();

    @Query("SELECT DISTINCT a.actionType FROM AuditEntry a")
    List<String> findDistinctActionTypes();
}
