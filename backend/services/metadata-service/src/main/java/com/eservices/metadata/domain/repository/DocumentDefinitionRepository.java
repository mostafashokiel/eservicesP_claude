package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.DocumentDefinition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DocumentDefinitionRepository extends JpaRepository<DocumentDefinition, UUID> {
    List<DocumentDefinition> findByServiceDefinitionId(UUID serviceDefinitionId);
}
