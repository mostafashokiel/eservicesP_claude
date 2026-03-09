package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.ServiceVersionSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ServiceVersionSnapshotRepository extends JpaRepository<ServiceVersionSnapshot, UUID> {
    List<ServiceVersionSnapshot> findByServiceDefinitionIdOrderByVersionNumberDesc(UUID serviceDefinitionId);
    Optional<ServiceVersionSnapshot> findByServiceDefinitionIdAndVersionNumber(UUID serviceDefinitionId, int versionNumber);
}
