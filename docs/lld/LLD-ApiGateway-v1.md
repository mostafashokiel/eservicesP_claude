# LLD-ApiGateway-v1: API Gateway

> **Document Type:** Low-Level Design
> **Service:** api-gateway
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-Platform-Overview-v1.md](../hld/HLD-Platform-Overview-v1.md)
> **Jira Epic:** MESP-173

---

## 1. Responsibilities

The API Gateway is the single ingress point for all client traffic. It handles:
1. TLS termination (behind HAProxy)
2. JWT validation against Keycloak JWKS
3. X-User header injection (`X-User-Id`, `X-User-Roles`, `X-User-Email`)
4. Request routing to downstream microservices
5. Rate limiting (per-IP and per-user)
6. CORS enforcement
7. Request/response logging with traceId

---

## 2. Route Configuration

```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: metadata-service
          uri: lb://metadata-service
          predicates:
            - Path=/api/v1/metadata/**
          filters:
            - AuthJwtFilter
            - AddUserHeadersFilter
            - RequestRateLimiter=...

        - id: sdui-engine
          uri: lb://sdui-engine
          predicates:
            - Path=/api/v1/sdui/**
          filters:
            - AuthJwtFilter
            - AddUserHeadersFilter

        - id: case-service
          uri: lb://case-service
          predicates:
            - Path=/api/v1/cases/**, /api/v1/citizen/cases/**
          filters:
            - AuthJwtFilter
            - AddUserHeadersFilter

        - id: payment-service-callback
          uri: lb://payment-service
          predicates:
            - Path=/api/v1/payments/callback
          # No JWT filter — HMAC validated by payment-service

        - id: payment-service
          uri: lb://payment-service
          predicates:
            - Path=/api/v1/payments/**
          filters:
            - AuthJwtFilter
            - AddUserHeadersFilter

        - id: workflow-engine
          uri: lb://workflow-engine
          predicates:
            - Path=/api/v1/workflow/**
          filters:
            - AuthJwtFilter
            - AddUserHeadersFilter

        - id: iam-service
          uri: lb://iam-service
          predicates:
            - Path=/api/v1/iam/**
          filters:
            - AuthJwtFilter
            - AddUserHeadersFilter

        - id: notification-service
          uri: lb://notification-service
          predicates:
            - Path=/api/v1/notifications/**
          filters:
            - AuthJwtFilter
            - AddUserHeadersFilter

        - id: file-service
          uri: lb://file-service
          predicates:
            - Path=/api/v1/files/**
          filters:
            - AuthJwtFilter
            - AddUserHeadersFilter
            - RequestSize=52428800
```

---

## 3. JWT Validation Filter (`AuthJwtFilter`)

```mermaid
sequenceDiagram
    participant REQ as Incoming Request
    participant GW as API Gateway
    participant KC as Keycloak JWKS

    REQ->>GW: Request + Authorization: Bearer {token}
    GW->>GW: Check JWKS cache (TTL 10min)
    alt JWKS Cache Miss
        GW->>KC: GET /realms/eservices/protocol/openid-connect/certs
        KC-->>GW: JWKS public keys
        GW->>GW: Cache JWKS
    end
    GW->>GW: Verify JWT signature
    GW->>GW: Check expiry (exp claim)
    alt Invalid / Expired
        GW-->>REQ: 401 Unauthorized
    else Valid
        GW->>GW: Extract sub, roles, email claims
        GW->>GW: Set X-User-Id, X-User-Roles, X-User-Email headers
        GW->>Downstream: Forward with headers
    end
```

---

## 4. Rate Limiting Configuration

```yaml
spring:
  cloud:
    gateway:
      default-filters:
        - name: RequestRateLimiter
          args:
            redis-rate-limiter.replenishRate: 50    # requests/second per user
            redis-rate-limiter.burstCapacity: 100
            redis-rate-limiter.requestedTokens: 1
            key-resolver: "#{@userKeyResolver}"     # rate limit by X-User-Id
```

---

## 5. CORS Configuration

```yaml
spring:
  cloud:
    gateway:
      globalcors:
        cors-configurations:
          '[/**]':
            allowedOriginPatterns:
              - "https://citizen.eservices.gov"
              - "https://admin.eservices.gov"
              - "https://officer.eservices.gov"
            allowedMethods: [GET, POST, PUT, DELETE, OPTIONS]
            allowedHeaders: ["*"]
            allowCredentials: true
            maxAge: 3600
```

---

## 6. X-User Header Specification

| Header | Source JWT Claim | Example Value |
|--------|-----------------|---------------|
| `X-User-Id` | `sub` | `550e8400-e29b-41d4-a716` |
| `X-User-Email` | `email` | `officer@eservices.gov` |
| `X-User-Roles` | `realm_access.roles` | `OFFICER,SUPERVISOR` |
| `X-User-Name` | `preferred_username` | `john.doe` |

---

## 7. Configuration Properties

```yaml
gateway:
  keycloak:
    jwks-uri: ${KEYCLOAK_URL}/realms/eservices/protocol/openid-connect/certs
    jwks-cache-ttl-minutes: 10
  rate-limit:
    enabled: true
    redis-host: ${REDIS_HOST}
  public-paths:
    - /api/v1/payments/callback
    - /actuator/health
```
