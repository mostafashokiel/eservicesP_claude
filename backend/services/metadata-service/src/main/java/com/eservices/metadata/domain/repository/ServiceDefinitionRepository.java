package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.ServiceDefinition;
import com.eservices.metadata.domain.model.ServiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ServiceDefinitionRepository extends JpaRepository<ServiceDefinition, UUID> {

    Optional<ServiceDefinition> findByServiceCode(String serviceCode);

    @Query("SELECT DISTINCT sd FROM ServiceDefinition sd LEFT JOIN FETCH sd.fields WHERE sd.id = :id")
    Optional<ServiceDefinition> findByIdWithDetails(UUID id);

    List<ServiceDefinition> findByStatus(ServiceStatus status);

    List<ServiceDefinition> findByCategory(String category);
}
