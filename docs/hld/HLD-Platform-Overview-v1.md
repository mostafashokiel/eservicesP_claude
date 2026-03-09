# HLD-Platform-Overview-v1: Metadata-Driven eServices Platform

> **Document Type:** High-Level Design — Platform Overview
> **Domain:** All Domains
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **SAD Reference:** Solution Architecture Document v1.0 — Section 1
> **BRD References:** PLAT-001 through PLAT-014
> **Related LLDs:** See individual service LLDs in `../lld/`
> **Jira Epic:** MESP-173 (Platform Foundation)

---

## 1. Context & Goals

### 1.1 Purpose
The Metadata-Driven eServices Platform is a white-label, on-premise government digital services platform. It enables government entities to configure, deploy, and operate citizen-facing digital services without writing code. Service forms, workflows, fees, documents, and notifications are all driven by metadata managed through the Admin Studio. This approach eliminates frontend redeployment for service changes and allows non-technical administrators to independently manage service configurations.

The platform is deployed on-premise on Kubernetes and serves three distinct user groups: citizens submitting applications, officers processing them, and administrators configuring the services.

### 1.2 Design Goals
- Server-Driven UI (SDUI): form structure is resolved server-side from metadata; the Angular renderer is a generic engine
- Full metadata ownership: service definitions, workflow rules, fees, and notifications are all configurable without code changes
- Event-driven, loosely-coupled microservices communicating via Kafka
- Security-first: OIDC/JWT authentication, RBAC enforcement, audit trail, and tamper-evident logs
- On-premise Kubernetes deployment with high availability at every tier
- Bilingual (English / Arabic) with full RTL support

### 1.3 Non-Goals
- Multi-cloud or public cloud deployment (Phase 1)
- Mobile native apps (web-responsive only)
- Third-party service marketplace (Phase 2)

---

## 2. Architecture Overview

### 2.1 Platform Component Diagram

```mermaid
graph TB
    subgraph "Citizen / Officer / Admin"
        CP[Citizen Portal<br/>Angular]
        OD[Officer Dashboard<br/>Angular]
        AS[Admin Studio<br/>Angular]
    end

    subgraph "Ingress Tier"
        HAP[HAProxy + Keepalived VIP]
        GW[API Gateway<br/>Spring Cloud Gateway]
    end

    subgraph "Auth"
        KC[Keycloak<br/>OIDC / OAuth2]
    end

    subgraph "Core Services"
        MS[Metadata Service]
        SE[SDUI Engine]
        CS[Case Service]
        WF[Workflow Engine<br/>Camunda]
        IAM[IAM Service]
        NS[Notification Service]
        PS[Payment Service]
        AUD[Audit Service]
        FS[File Service]
        AI[AI Scaffold Service]
    end

    subgraph "Data Tier"
        PG[(PostgreSQL<br/>Patroni HA)]
        RD[(Redis Sentinel)]
        ES[(Elasticsearch)]
        MN[(MinIO)]
    end

    subgraph "Messaging"
        KF[Apache Kafka<br/>3-node cluster]
    end

    subgraph "Observability"
        ELK[ELK Stack]
        PROM[Prometheus + Grafana]
        JAE[Jaeger / OTEL]
    end

    CP & OD & AS --> HAP --> GW
    GW --> KC
    GW --> MS & SE & CS & WF & IAM & NS & PS & FS & AI
    CS & WF & NS & PS & AUD --> KF
    MS & SE --> RD
    CS & WF & IAM & PS & NS & FS --> PG
    AUD --> ES
    FS --> MN
    GW & MS & CS & WF --> ELK
    GW & MS & CS & WF --> PROM
    GW & MS & CS & WF --> JAE
```

### 2.2 Deployment Zones

```mermaid
graph LR
    subgraph "DMZ"
        HAP[HAProxy VIP]
    end
    subgraph "App Zone"
        GW[API Gateway]
        KC[Keycloak]
        SVC[Microservices<br/>12 pods]
    end
    subgraph "Data Zone"
        PG[PostgreSQL Cluster]
        KF[Kafka Cluster]
        RD[Redis Cluster]
        ES[Elasticsearch]
        MN[MinIO]
    end
    subgraph "Ops Zone"
        ELK[ELK + Prometheus<br/>+ Grafana + Jaeger]
        VLT[HashiCorp Vault]
    end

    Internet --> HAP --> GW --> SVC
    SVC --> PG & KF & RD & ES & MN
    SVC --> VLT
    SVC -.->|logs/metrics/traces| ELK & Prometheus & Jaeger
```

---

## 3. Key Architectural Patterns

### 3.1 Server-Driven UI (SDUI)
The Admin Studio writes ServiceDefinition metadata to the Metadata Service. When a citizen opens a form, the SDUI Engine resolves a `ComponentDescriptor[]` from the metadata and returns it to the Angular renderer. The renderer is a generic factory — it never knows what fields will appear until runtime.

```mermaid
sequenceDiagram
    participant Citizen as Citizen Browser
    participant GW as API Gateway
    participant SE as SDUI Engine
    participant MS as Metadata Service
    participant RD as Redis Cache

    Citizen->>GW: GET /api/v1/sdui/descriptor/{serviceId}
    GW->>SE: Forward + X-User headers
    SE->>RD: GET descriptor:{serviceId}:{locale}
    alt Cache Hit
        RD-->>SE: ComponentDescriptor[]
    else Cache Miss
        SE->>MS: GET /metadata/services/{serviceId}
        MS-->>SE: ServiceDefinition
        SE->>SE: Resolve ComponentDescriptors + Conditions
        SE->>RD: SET descriptor:{serviceId}:{locale} TTL=5min
    end
    SE-->>Citizen: ComponentDescriptor[]
```

### 3.2 Event-Driven Case Lifecycle
All state changes are published to Kafka. Downstream services (Notification, Audit, Workflow) are decoupled consumers.

```mermaid
sequenceDiagram
    participant CS as Case Service
    participant KF as Kafka
    participant WF as Workflow Engine
    participant NS as Notification Service
    participant AUD as Audit Service

    CS->>KF: case.application.status_changed
    KF->>WF: Consume → advance BPMN process
    KF->>NS: Consume → send applicant notification
    KF->>AUD: Consume → append audit entry
```

### 3.3 DDD Layering (all backend services)
```
interfaces/     ← REST controllers, DTOs, mappers
application/    ← Use cases, command/query handlers
domain/         ← Aggregates, entities, value objects, domain services
infrastructure/ ← JPA repositories, Kafka adapters, external clients
```

---

## 4. Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Backend | Java + Spring Boot | 17 / 3.x |
| Frontend | Angular + NX | 17+ / 18+ |
| API Gateway | Spring Cloud Gateway | 4.x |
| Auth | Keycloak | 24+ |
| Database | PostgreSQL + Patroni | 15+ |
| Messaging | Apache Kafka | 3.x |
| Cache | Redis Sentinel | 7+ |
| Search/Audit | Elasticsearch | 8.x |
| File Storage | MinIO | Latest |
| Workflow | Camunda (embedded) | 7.x |
| Secrets | HashiCorp Vault | 1.15+ |
| Container | Kubernetes + Helm | 1.28+ |
| Observability | ELK + Prometheus + Jaeger | - |
| Build/CI | Maven + GitLab CI / Jenkins | - |

---

## 5. NFR Targets

| NFR | Target | Mechanism |
|-----|--------|-----------|
| API Response Time | P95 < 500ms, P99 < 2s | Redis caching, connection pooling, async events |
| SDUI Descriptor Resolution | P95 < 100ms | Redis cache with Kafka invalidation |
| Availability | 99.9% | HA at every tier (Patroni, Kafka 3-node, Redis Sentinel, HAProxy VIP) |
| Concurrent Users | 1,000 simultaneous | Horizontal pod autoscaling, HikariCP pools |
| Audit Retention | 7 years | Elasticsearch ILM cold tier + deletion policy |
| File Upload | Max 50MB per file | MinIO streaming upload, ClamAV async scan |
| Auth Token TTL | Access: 5min, Refresh: 8h | Keycloak realm config |
| Recovery Time Objective | < 30s for DB failover | Patroni auto-failover |

---

## 6. Security Architecture

- **Perimeter:** HAProxy TLS termination; internal traffic over mTLS in Kubernetes
- **Authentication:** Keycloak OIDC; all three Angular apps use silent token refresh
- **Authorisation:** API Gateway validates JWT; IAM Service enforces RBAC per endpoint
- **Secrets:** HashiCorp Vault with Kubernetes auth method; no secrets in Git or ConfigMaps
- **Audit:** Every mutation event published to Kafka and persisted in Elasticsearch with SHA-256 hash chaining
- **File Safety:** ClamAV synchronous scan on every upload; MIME type whitelist enforced
- **Dependency Security:** OWASP dependency-check on every Maven build; Trivy on Docker images

---

## 7. Data Sovereignty & PII

- All data stored on-premise; no data leaves the Kubernetes cluster
- PII fields (name, Emirates ID, phone) masked in all application logs using Log4j2 masking rules
- Database schemas are segregated per domain (`schema_case`, `schema_metadata`, etc.)
- GDPR/local data protection: data classification labels applied to all entities

---

## 8. Open Questions

| # | Question | Owner | Due Date | Status |
|---|----------|-------|----------|--------|
| 1 | Camunda 7 vs Camunda 8 for on-premise BPMN? | Architect | Sprint 1 | Open — see ADR-003 |
| 2 | RKE2 vs kubeadm for K8s distribution? | DevOps Lead | Sprint 1 | Open — see ADR-006 |
| 3 | Noqodi API version (REST vs SOAP)? | Tech Lead | Sprint 4 | Open |
| 4 | OCR provider selection (open-source vs licensed)? | Architect | Sprint 3 | Open |

---

## 9. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-07 | Solution Architect | Initial platform overview draft |
