package com.eservices.iam.api;

import com.eservices.common.api.ApiResponse;
import com.eservices.iam.application.dto.PermissionDto;
import com.eservices.iam.application.dto.RoleDto;
import com.eservices.iam.application.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/iam/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RoleDto>>> listRoles() {
        List<RoleDto> roles = roleService.listRoles();
        return ResponseEntity.ok(ApiResponse.ok(roles));
    }

    @GetMapping("/{id}/permissions")
    public ResponseEntity<ApiResponse<List<PermissionDto>>> getPermissions(@PathVariable UUID id) {
        List<PermissionDto> permissions = roleService.getPermissions(id);
        return ResponseEntity.ok(ApiResponse.ok(permissions));
    }
}
