package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.ValidationRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ValidationRuleRepository extends JpaRepository<ValidationRule, UUID> {
    List<ValidationRule> findByFieldDefinitionId(UUID fieldDefinitionId);
    List<ValidationRule> findByFieldDefinitionIdAndActiveTrue(UUID fieldDefinitionId);
}
