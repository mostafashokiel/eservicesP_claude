# LLD-IAMService-v1: IAM Service

> **Document Type:** Low-Level Design
> **Service:** iam-service
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-IAM-v1.md](../hld/HLD-IAM-v1.md)
> **Jira Epic:** MESP-178

---

## 1. Class Diagram

```mermaid
classDiagram
    class UserProfile {
        +UUID id
        +String keycloakId
        +String email
        +String displayName
        +UserStatus status
        +Instant createdAt
        +Instant updatedAt
    }

    class Role {
        +UUID id
        +String name
        +String description
        +Boolean mfaRequired
    }

    class Permission {
        +UUID id
        +UUID roleId
        +String resource
        +String action
    }

    class UserRole {
        +UUID userId
        +UUID roleId
        +UUID assignedBy
        +Instant assignedAt
    }

    class AuthorisationService {
        +isAuthorised(UUID userId, String role, String resource, String action) Boolean
        -loadPermissions(String role) List~Permission~
        -cacheKey(String role) String
    }

    class KeycloakUserManagementService {
        +createUser(CreateUserCommand) UUID
        +assignRoles(UUID userId, List~String~ roles)
        +deactivateUser(UUID userId)
        +resetPassword(UUID userId)
        -keycloakAdminClient KeycloakAdminClient
    }

    UserProfile "1" -- "0..*" UserRole
    Role "1" -- "0..*" UserRole
    Role "1" *-- "0..*" Permission
    AuthorisationService --> Permission
    KeycloakUserManagementService --> UserProfile
```

---

## 2. Database Schema: `schema_iam`

```sql
CREATE TABLE user_profile (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    keycloak_id     VARCHAR(255) NOT NULL UNIQUE,
    email           VARCHAR(255) NOT NULL UNIQUE,
    display_name    VARCHAR(255) NOT NULL,
    status          VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      VARCHAR(100) NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by      VARCHAR(100) NOT NULL
);

CREATE TABLE role (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL UNIQUE,
    description     VARCHAR(500),
    mfa_required    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE permission (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id     UUID NOT NULL REFERENCES role(id),
    resource    VARCHAR(200) NOT NULL,
    action      VARCHAR(100) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(role_id, resource, action)
);

CREATE TABLE user_role (
    user_id     UUID NOT NULL REFERENCES user_profile(id),
    role_id     UUID NOT NULL REFERENCES role(id),
    assigned_by UUID NOT NULL,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY(user_id, role_id)
);

-- Seed data: default roles
INSERT INTO role (id, name, description, mfa_required) VALUES
    (gen_random_uuid(), 'CITIZEN', 'Self-registered applicant', false),
    (gen_random_uuid(), 'OFFICER', 'Case processing officer', true),
    (gen_random_uuid(), 'SUPERVISOR', 'Officer manager / escalation handler', true),
    (gen_random_uuid(), 'ADMIN', 'Service configuration administrator', true),
    (gen_random_uuid(), 'SUPER_ADMIN', 'User and system management', true);

CREATE INDEX idx_permission_role ON permission(role_id);
CREATE INDEX idx_user_role_user ON user_role(user_id);
```

---

## 3. API Endpoints

| Method | Path | Request | Response | Auth |
|--------|------|---------|----------|------|
| `POST` | `/api/v1/iam/authorize` | `{userId, role, resource, action}` | `{allowed: bool}` | Internal |
| `POST` | `/api/v1/iam/users` | `CreateUserRequest` | `UserResponse` | SUPER_ADMIN |
| `GET` | `/api/v1/iam/users` | `?page&size&status` | `Page<UserSummary>` | ADMIN |
| `GET` | `/api/v1/iam/users/{id}` | — | `UserResponse` | ADMIN |
| `PUT` | `/api/v1/iam/users/{id}/roles` | `{roles: []}` | `UserResponse` | SUPER_ADMIN |
| `DELETE` | `/api/v1/iam/users/{id}` | — | 204 | SUPER_ADMIN |
| `GET` | `/api/v1/iam/roles` | — | `List<RoleResponse>` | ADMIN |
| `GET` | `/api/v1/iam/permissions` | `?role` | `List<PermissionResponse>` | ADMIN |

---

## 4. Permission Cache (Redis)

```
Key: iam:permissions:{roleName}
TTL: 300 seconds
Evict: on UserRole assignment change
Value: JSON array of {resource, action} pairs
```

---

## 5. Configuration Properties

```yaml
iam-service:
  keycloak:
    server-url: ${KEYCLOAK_URL}
    realm: eservices
    client-id: ${KEYCLOAK_ADMIN_CLIENT_ID}
    client-secret: ${KEYCLOAK_ADMIN_CLIENT_SECRET}
  cache:
    permission-ttl-seconds: 300
  kafka:
    bootstrap-servers: ${KAFKA_BOOTSTRAP_SERVERS}
    producer:
      topics:
        user-created: iam.user.created
        user-deactivated: iam.user.deactivated
```
