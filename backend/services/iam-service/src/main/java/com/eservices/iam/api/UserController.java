package com.eservices.iam.api;

import com.eservices.common.api.ApiResponse;
import com.eservices.iam.application.dto.AssignRolesRequest;
import com.eservices.iam.application.dto.CreateUserRequest;
import com.eservices.iam.application.dto.UserProfileDto;
import com.eservices.iam.application.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/iam/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping
    public ResponseEntity<ApiResponse<UserProfileDto>> createUser(@Valid @RequestBody CreateUserRequest request) {
        UserProfileDto dto = userService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<UserProfileDto>>> listUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<UserProfileDto> result = userService.listUsers(
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserProfileDto>> getUser(@PathVariable UUID id) {
        UserProfileDto dto = userService.getUser(id);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PutMapping("/{id}/roles")
    public ResponseEntity<ApiResponse<UserProfileDto>> assignRoles(
            @PathVariable UUID id,
            @Valid @RequestBody AssignRolesRequest request) {
        UserProfileDto dto = userService.assignRoles(id, request);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @DeleteMapping("/{id}/roles/{roleId}")
    public ResponseEntity<ApiResponse<Void>> revokeRole(
            @PathVariable UUID id,
            @PathVariable UUID roleId) {
        userService.revokeRole(id, roleId);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
