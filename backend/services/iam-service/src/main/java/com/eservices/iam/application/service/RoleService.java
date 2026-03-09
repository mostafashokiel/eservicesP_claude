package com.eservices.iam.application.service;

import com.eservices.iam.application.dto.PermissionDto;
import com.eservices.iam.application.dto.RoleDto;
import com.eservices.iam.application.mapper.IamMapper;
import com.eservices.iam.domain.model.Permission;
import com.eservices.iam.domain.model.Role;
import com.eservices.iam.domain.repository.PermissionRepository;
import com.eservices.iam.domain.repository.RoleRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class RoleService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final IamMapper mapper;

    @Transactional(readOnly = true)
    public List<RoleDto> listRoles() {
        List<Role> roles = roleRepository.findAll();
        return mapper.toRoleDtoList(roles);
    }

    @Transactional(readOnly = true)
    public List<PermissionDto> getPermissions(UUID roleId) {
        if (!roleRepository.existsById(roleId)) {
            throw new EntityNotFoundException("Role not found with id: " + roleId);
        }
        List<Permission> permissions = permissionRepository.findByRoleId(roleId);
        return mapper.toPermissionDtoList(permissions);
    }
}
