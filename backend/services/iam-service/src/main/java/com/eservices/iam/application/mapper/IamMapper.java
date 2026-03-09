package com.eservices.iam.application.mapper;

import com.eservices.iam.application.dto.PermissionDto;
import com.eservices.iam.application.dto.RoleDto;
import com.eservices.iam.application.dto.UserProfileDto;
import com.eservices.iam.domain.model.Permission;
import com.eservices.iam.domain.model.Role;
import com.eservices.iam.domain.model.UserProfile;
import com.eservices.iam.domain.model.UserRole;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface IamMapper {

    @Mapping(target = "status", expression = "java(user.getStatus().name())")
    @Mapping(target = "roles", source = "userRoles", qualifiedByName = "mapUserRolesToRoleDtos")
    UserProfileDto toUserProfileDto(UserProfile user);

    @Named("mapUserRolesToRoleDtos")
    default List<RoleDto> mapUserRolesToRoleDtos(List<UserRole> userRoles) {
        if (userRoles == null) {
            return Collections.emptyList();
        }
        return userRoles.stream()
                .map(ur -> toRoleDto(ur.getRole()))
                .collect(Collectors.toList());
    }

    RoleDto toRoleDto(Role role);

    List<RoleDto> toRoleDtoList(List<Role> roles);

    PermissionDto toPermissionDto(Permission permission);

    List<PermissionDto> toPermissionDtoList(List<Permission> permissions);
}
