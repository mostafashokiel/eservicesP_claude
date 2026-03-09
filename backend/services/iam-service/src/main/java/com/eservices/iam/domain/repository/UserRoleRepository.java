package com.eservices.iam.domain.repository;

import com.eservices.iam.domain.model.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UserRoleRepository extends JpaRepository<UserRole, UUID> {
    List<UserRole> findByUserId(UUID userId);

    void deleteByUserIdAndRoleId(UUID userId, UUID roleId);
}
