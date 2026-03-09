package com.eservices.workflow.domain.repository;

import com.eservices.workflow.domain.model.WorkflowDefinition;
import com.eservices.workflow.domain.model.WorkflowDefinitionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkflowDefinitionRepository extends JpaRepository<WorkflowDefinition, UUID> {

    List<WorkflowDefinition> findByServiceDefinitionId(UUID serviceDefinitionId);

    List<WorkflowDefinition> findByStatus(WorkflowDefinitionStatus status);

    Optional<WorkflowDefinition> findByProcessDefinitionKey(String processDefinitionKey);

    Optional<WorkflowDefinition> findByServiceDefinitionIdAndStatus(UUID serviceDefinitionId, WorkflowDefinitionStatus status);
}
