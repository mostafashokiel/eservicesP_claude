package com.eservices.metadata.domain.repository;

import com.eservices.metadata.domain.model.ServiceAddonLink;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ServiceAddonLinkRepository extends JpaRepository<ServiceAddonLink, UUID> {
    List<ServiceAddonLink> findByParentServiceIdOrderByDisplayOrderAsc(UUID parentServiceId);
    void deleteByParentServiceIdAndAddonServiceId(UUID parentServiceId, UUID addonServiceId);
    boolean existsByParentServiceIdAndAddonServiceId(UUID parentServiceId, UUID addonServiceId);
}
