package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.NotificationTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface NotificationTemplateRepository extends JpaRepository<NotificationTemplate, UUID> {
    List<NotificationTemplate> findByServiceDefinitionId(UUID serviceDefinitionId);
}
