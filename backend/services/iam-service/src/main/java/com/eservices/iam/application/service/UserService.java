package com.eservices.iam.application.service;

import com.eservices.iam.application.dto.*;
import com.eservices.iam.application.mapper.IamMapper;
import com.eservices.iam.domain.model.*;
import com.eservices.iam.domain.repository.PermissionRepository;
import com.eservices.iam.domain.repository.RoleRepository;
import com.eservices.iam.domain.repository.UserProfileRepository;
import com.eservices.iam.domain.repository.UserRoleRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private static final String PERMISSIONS_CACHE_PREFIX = "iam:permissions:";
    private static final Duration CACHE_TTL = Duration.ofSeconds(300);

    private final UserProfileRepository userProfileRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final PermissionRepository permissionRepository;
    private final IamMapper mapper;
    private final RedisTemplate<String, Object> redisTemplate;

    @Transactional
    public UserProfileDto createUser(CreateUserRequest request) {
        log.info("Creating user with email: {}", request.getEmail());

        UserProfile user = UserProfile.builder()
                .email(request.getEmail())
                .displayName(request.getDisplayName())
                .phone(request.getPhone())
                .keycloakId(request.getKeycloakId())
                .status(UserStatus.ACTIVE)
                .build();

        user = userProfileRepository.save(user);
        log.info("User created with id: {}", user.getId());
        return mapper.toUserProfileDto(user);
    }

    @Transactional(readOnly = true)
    public UserProfileDto getUser(UUID id) {
        UserProfile user = userProfileRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with id: " + id));
        return mapper.toUserProfileDto(user);
    }

    @Transactional(readOnly = true)
    public Page<UserProfileDto> listUsers(Pageable pageable) {
        return userProfileRepository.findAll(pageable)
                .map(mapper::toUserProfileDto);
    }

    @Transactional
    public UserProfileDto assignRoles(UUID userId, AssignRolesRequest request) {
        log.info("Assigning roles {} to user {}", request.getRoleIds(), userId);

        UserProfile user = userProfileRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found with id: " + userId));

        for (UUID roleId : request.getRoleIds()) {
            Role role = roleRepository.findById(roleId)
                    .orElseThrow(() -> new EntityNotFoundException("Role not found with id: " + roleId));

            boolean alreadyAssigned = user.getUserRoles().stream()
                    .anyMatch(ur -> ur.getRole().getId().equals(roleId));

            if (!alreadyAssigned) {
                UserRole userRole = UserRole.builder()
                        .user(user)
                        .role(role)
                        .build();
                user.getUserRoles().add(userRole);
            }
        }

        user = userProfileRepository.save(user);
        evictPermissionsCache(userId);
        log.info("Roles assigned successfully to user {}", userId);
        return mapper.toUserProfileDto(user);
    }

    @Transactional
    public void revokeRole(UUID userId, UUID roleId) {
        log.info("Revoking role {} from user {}", roleId, userId);

        UserProfile user = userProfileRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found with id: " + userId));

        boolean removed = user.getUserRoles().removeIf(ur -> ur.getRole().getId().equals(roleId));
        if (!removed) {
            throw new EntityNotFoundException("User " + userId + " does not have role " + roleId);
        }

        userProfileRepository.save(user);
        evictPermissionsCache(userId);
        log.info("Role {} revoked from user {}", roleId, userId);
    }

    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public AuthorizeResponse authorize(AuthorizeRequest request) {
        String cacheKey = PERMISSIONS_CACHE_PREFIX + request.getUserId();

        // Check Redis cache first
        List<String> cachedPermissions = (List<String>) redisTemplate.opsForValue().get(cacheKey);
        List<String> roleNames;

        if (cachedPermissions != null) {
            log.debug("Cache hit for user permissions: {}", request.getUserId());
            String permissionKey = request.getResource() + ":" + request.getAction();
            boolean authorized = cachedPermissions.contains(permissionKey);

            // Retrieve role names from user roles
            roleNames = getUserRoleNames(request.getUserId());

            return AuthorizeResponse.builder()
                    .authorized(authorized)
                    .roles(roleNames)
                    .build();
        }

        log.debug("Cache miss for user permissions: {}", request.getUserId());

        // Query DB
        UserProfile user = userProfileRepository.findById(request.getUserId())
                .orElseThrow(() -> new EntityNotFoundException("User not found with id: " + request.getUserId()));

        List<UUID> roleIds = user.getUserRoles().stream()
                .map(ur -> ur.getRole().getId())
                .collect(Collectors.toList());

        roleNames = user.getUserRoles().stream()
                .map(ur -> ur.getRole().getName())
                .collect(Collectors.toList());

        if (roleIds.isEmpty()) {
            return AuthorizeResponse.builder()
                    .authorized(false)
                    .roles(roleNames)
                    .build();
        }

        List<Permission> permissions = permissionRepository.findByRoleIdIn(roleIds);

        // Build permission strings and cache them
        List<String> permissionStrings = permissions.stream()
                .map(p -> p.getResource() + ":" + p.getAction())
                .distinct()
                .collect(Collectors.toList());

        redisTemplate.opsForValue().set(cacheKey, permissionStrings, CACHE_TTL);

        String requiredPermission = request.getResource() + ":" + request.getAction();
        boolean authorized = permissionStrings.contains(requiredPermission);

        return AuthorizeResponse.builder()
                .authorized(authorized)
                .roles(roleNames)
                .build();
    }

    private List<String> getUserRoleNames(UUID userId) {
        List<UserRole> userRoles = userRoleRepository.findByUserId(userId);
        return userRoles.stream()
                .map(ur -> ur.getRole().getName())
                .collect(Collectors.toList());
    }

    private void evictPermissionsCache(UUID userId) {
        String cacheKey = PERMISSIONS_CACHE_PREFIX + userId;
        redisTemplate.delete(cacheKey);
        log.debug("Evicted permissions cache for user: {}", userId);
    }
}
