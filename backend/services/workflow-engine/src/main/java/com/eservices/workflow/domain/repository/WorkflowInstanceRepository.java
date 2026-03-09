package com.eservices.workflow.domain.repository;

import com.eservices.workflow.domain.model.WorkflowInstance;
import com.eservices.workflow.domain.model.WorkflowInstanceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkflowInstanceRepository extends JpaRepository<WorkflowInstance, UUID> {

    Optional<WorkflowInstance> findByCaseId(UUID caseId);

    Optional<WorkflowInstance> findByProcessInstanceId(String processInstanceId);

    Page<WorkflowInstance> findByStatus(WorkflowInstanceStatus status, Pageable pageable);

    Page<WorkflowInstance> findByServiceDefinitionId(UUID serviceDefinitionId, Pageable pageable);
}
