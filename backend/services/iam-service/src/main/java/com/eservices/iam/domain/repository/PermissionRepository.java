package com.eservices.iam.domain.repository;

import com.eservices.iam.domain.model.Permission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PermissionRepository extends JpaRepository<Permission, UUID> {
    List<Permission> findByRoleId(UUID roleId);

    List<Permission> findByRoleIdIn(List<UUID> roleIds);

    boolean existsByRoleIdAndResourceAndAction(UUID roleId, String resource, String action);
}
