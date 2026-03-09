package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.ConditionRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ConditionRuleRepository extends JpaRepository<ConditionRule, UUID> {
    List<ConditionRule> findByFieldDefinitionId(UUID fieldDefinitionId);
}
