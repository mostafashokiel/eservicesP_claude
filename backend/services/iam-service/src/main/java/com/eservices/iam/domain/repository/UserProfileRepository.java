package com.eservices.iam.domain.repository;

import com.eservices.iam.domain.model.UserProfile;
import com.eservices.iam.domain.model.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserProfileRepository extends JpaRepository<UserProfile, UUID> {
    Optional<UserProfile> findByEmail(String email);

    Optional<UserProfile> findByKeycloakId(UUID keycloakId);

    Page<UserProfile> findByStatus(UserStatus status, Pageable pageable);
}
