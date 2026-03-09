package com.eservices.iam.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileDto {
    private UUID id;
    private UUID keycloakId;
    private String email;
    private String displayName;
    private String phone;
    private String status;
    private List<RoleDto> roles;
    private Instant createdAt;
}
