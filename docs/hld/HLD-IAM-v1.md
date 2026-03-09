# HLD-IAM-v1: Identity & Access Management

> **Document Type:** High-Level Design
> **Domain:** Identity & Access Management
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **SAD Reference:** Solution Architecture Document v1.0 — Section 6
> **BRD References:** IAM-001 through IAM-008
> **Related LLDs:** [LLD-IAMService-v1.md](../lld/LLD-IAMService-v1.md)
> **Jira Epic:** MESP-178

---

## 1. Context & Goals

### 1.1 Purpose
The IAM domain provides authentication and fine-grained authorisation for all platform users. Authentication is delegated entirely to Keycloak using OIDC/OAuth2. The custom IAM Service manages the RBAC permission store — mapping roles to resource/action pairs — and provides an authorisation enforcement API used by the API Gateway and individual services for complex permission checks.

Three user populations exist: Citizens (self-registered via Keycloak), Officers (provisioned by admins), and Admins (provisioned by super-admins). MFA (TOTP) is mandatory for OFFICER and ADMIN roles.

### 1.2 Design Goals
- Keycloak as the single identity provider; no custom auth implementation
- JWT tokens carry role claims; API Gateway validates and injects X-User headers
- IAM Service owns the permission policy store — no permission logic scattered across services
- MFA enforced at the Keycloak authentication flow level, not in application code
- Session limits: max 1 active session per user; 30-minute idle timeout

### 1.3 Non-Goals
- Federation with external IdPs (Phase 2)
- Citizen identity verification (Emirates ID integration — separate spike)

---

## 2. Architecture Overview

### 2.1 Component Diagram

```mermaid
graph TB
    subgraph "IAM Domain"
        KC[Keycloak<br/>OIDC/OAuth2] --> PGK[(Keycloak DB<br/>PostgreSQL)]
        IAM[IAM Service<br/>Spring Boot] --> PGI[(schema_iam<br/>PostgreSQL)]
        KC --> IAM
    end

    subgraph "Clients"
        CP[Citizen Portal] --> KC
        OD[Officer Dashboard] --> KC
        AS[Admin Studio] --> KC
    end

    subgraph "Enforcement"
        GW[API Gateway] --> KC
        GW --> IAM
        SVC[Microservices] --> IAM
    end
```

### 2.2 Auth Flow

```mermaid
sequenceDiagram
    participant U as User Browser
    participant APP as Angular App
    participant KC as Keycloak
    participant GW as API Gateway
    participant SVC as Microservice

    U->>APP: Navigate to protected route
    APP->>KC: Redirect to /auth (OIDC)
    KC->>KC: Authenticate (+ MFA if OFFICER/ADMIN)
    KC-->>APP: Authorization code
    APP->>KC: Exchange code for tokens
    KC-->>APP: access_token + refresh_token
    APP->>GW: API request + Bearer access_token
    GW->>KC: Validate token (JWKS)
    GW->>GW: Inject X-User-Id, X-User-Roles, X-User-Email headers
    GW->>SVC: Forward request + X-User headers
    SVC-->>APP: Response
```

---

## 3. Component Interactions

### 3.1 RBAC Authorisation Check

```mermaid
sequenceDiagram
    participant GW as API Gateway
    participant IAM as IAM Service
    participant SVC as Target Service

    GW->>IAM: POST /api/v1/iam/authorize {userId, role, resource, action}
    IAM->>IAM: Lookup permission: role + resource + action
    alt Permitted
        IAM-->>GW: 200 OK {allowed: true}
        GW->>SVC: Forward request
    else Denied
        IAM-->>GW: 200 OK {allowed: false}
        GW-->>Client: 403 Forbidden (RFC 7807)
    end
```

### 3.2 User Provisioning (Admin)

```mermaid
sequenceDiagram
    participant ADMIN as Admin User
    participant AS as Admin Studio
    participant IAM as IAM Service
    participant KC as Keycloak Admin API

    ADMIN->>AS: Create Officer user form
    AS->>IAM: POST /api/v1/iam/users {email, roles}
    IAM->>KC: Create user via Admin REST API
    KC-->>IAM: userId
    IAM->>KC: Assign realm roles
    IAM->>IAM: Store role mapping in schema_iam
    IAM-->>AS: 201 Created {userId}
```

---

## 4. Data Overview

### 4.1 Core Data Entities

| Entity | Purpose | Key Attributes |
|--------|---------|----------------|
| UserProfile | Platform user record | id, keycloakId, email, displayName, status |
| Role | RBAC role definition | id, name, description |
| Permission | Role-Resource-Action grant | id, roleId, resource, action |
| UserRole | User-to-Role assignment | userId, roleId, assignedBy, assignedAt |

### 4.2 Roles

| Role | Description | MFA Required |
|------|-------------|-------------|
| CITIZEN | Self-registered applicant | No |
| OFFICER | Case processing officer | Yes (TOTP) |
| SUPERVISOR | Officer's manager; handles escalations | Yes (TOTP) |
| ADMIN | Service configuration administrator | Yes (TOTP) |
| SUPER_ADMIN | User and system management | Yes (TOTP) |

### 4.3 Kafka Events Published

| Topic | Event | Trigger |
|-------|-------|---------|
| `iam.user.created` | `UserCreatedEvent` | New user provisioned |
| `iam.user.deactivated` | `UserDeactivatedEvent` | User deactivated |

---

## 5. API Surface

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/api/v1/iam/authorize` | Check permission | Internal (Gateway) |
| `POST` | `/api/v1/iam/users` | Create user | SUPER_ADMIN |
| `GET` | `/api/v1/iam/users` | List users | ADMIN |
| `PUT` | `/api/v1/iam/users/{id}/roles` | Assign roles | SUPER_ADMIN |
| `DELETE` | `/api/v1/iam/users/{id}` | Deactivate user | SUPER_ADMIN |
| `GET` | `/api/v1/iam/roles` | List roles | ADMIN |
| `GET` | `/api/v1/iam/permissions` | List permissions | ADMIN |

---

## 6. NFR Mapping

| NFR | Target | How Achieved |
|-----|--------|-------------|
| Auth Latency | < 50ms (JWKS cache) | API Gateway caches Keycloak JWKS; no round-trip per request |
| Authorise Latency | P95 < 30ms | Permission table cached in Redis; invalidated on role change |
| Token Expiry | Access: 5min / Refresh: 8h | Keycloak realm config; Angular silent refresh |
| MFA Enrollment | Mandatory first-login | Keycloak required-action: CONFIGURE_TOTP |
| Session Control | Max 1 session per user | Keycloak: max-session=1 per realm |

---

## 7. Dependencies

### 7.1 Upstream
| Service | Interface | Data |
|---------|-----------|------|
| Keycloak | Admin REST API | User creation, role assignment |

### 7.2 Downstream
| Service | Interface | Data |
|---------|-----------|------|
| All Microservices | X-User headers (via Gateway) | User ID, roles, email |
| Audit Service | Kafka | User lifecycle events |
| Notification Service | Kafka | Account events (welcome email, deactivation) |

---

## 8. Security Considerations

- **Authentication:** Keycloak OIDC; tokens signed with RS256; JWKS rotated quarterly
- **Authorisation:** Permission checks performed by IAM Service; never inline in business code
- **MFA:** TOTP mandatory for OFFICER, ADMIN, SUPER_ADMIN at Keycloak flow level
- **Breach Detection:** HaveIBeenPwned API checked at password set/change
- **PII Handling:** Email addresses in logs are masked after the `@` symbol

---

## 9. Open Questions

| # | Question | Owner | Due Date | Status |
|---|----------|-------|----------|--------|
| 1 | Should Citizens require email verification before submission? | Product Owner | Sprint 6 | Open |
| 2 | Emirates ID integration for Citizen identity proofing? | Architect | Sprint 6 | Open |

---

## 10. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-07 | Solution Architect | Initial draft |
