package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.WorkflowDefinition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface WorkflowDefinitionRepository extends JpaRepository<WorkflowDefinition, UUID> {
    List<WorkflowDefinition> findByServiceDefinitionId(UUID serviceDefinitionId);
}
