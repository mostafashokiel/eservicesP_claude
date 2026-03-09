package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.ApprovalStatus;
import com.eservices.metadata.domain.model.FeeChangeRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FeeChangeRequestRepository extends JpaRepository<FeeChangeRequest, UUID> {
    List<FeeChangeRequest> findByServiceDefinitionIdOrderByCreatedAtDesc(UUID serviceDefinitionId);
    List<FeeChangeRequest> findByStatusOrderByCreatedAtDesc(ApprovalStatus status);
}
