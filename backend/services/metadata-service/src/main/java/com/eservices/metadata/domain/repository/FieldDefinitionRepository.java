package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.FieldDefinition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FieldDefinitionRepository extends JpaRepository<FieldDefinition, UUID> {
    List<FieldDefinition> findByServiceDefinitionIdOrderByDisplayOrderAsc(UUID serviceDefinitionId);
}
