package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.FeeDefinition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FeeDefinitionRepository extends JpaRepository<FeeDefinition, UUID> {
    List<FeeDefinition> findByServiceDefinitionId(UUID serviceDefinitionId);
}
