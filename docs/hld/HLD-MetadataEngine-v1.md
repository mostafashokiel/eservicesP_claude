# HLD-MetadataEngine-v1: Metadata Engine & Server-Driven UI (SDUI)

> **Document Type:** High-Level Design
> **Domain:** Metadata Engine & SDUI
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **SAD Reference:** Solution Architecture Document v1.0 — Section 2
> **BRD References:** META-001 through META-013
> **Related LLDs:** [LLD-MetadataService-v1.md](../lld/LLD-MetadataService-v1.md), [LLD-SDUIEngine-v1.md](../lld/LLD-SDUIEngine-v1.md)
> **Jira Epic:** MESP-174

---

## 1. Context & Goals

### 1.1 Purpose
The Metadata Engine is the core of the platform's no-code philosophy. It stores the complete definition of every government service — its fields, validation rules, conditional logic, document requirements, fee structures, and workflow definitions — as structured metadata in PostgreSQL. The SDUI Engine reads this metadata and produces `ComponentDescriptor` payloads that the Angular renderer consumes to dynamically build forms and views without any frontend code changes.

When an administrator adds a new field or changes a validation rule in the Admin Studio, the change is immediately reflected to all citizens on their next form load. There is no build or deployment involved.

### 1.2 Design Goals
- Metadata is the single source of truth for every service's form, rules, fees, and workflow
- SDUI descriptor resolution must be under 100ms P95 via Redis caching
- All metadata changes are versioned and rollback-capable
- Localisation (EN/AR) is resolved server-side; the client receives translated strings
- Real-time preview for Admin Studio without committing changes

### 1.3 Non-Goals
- Storing applicant-submitted form data (that is Case Service's responsibility)
- Rendering logic (that is the Angular SDUI renderer's responsibility)
- Payment gateway integration (Payment Service owns that)

---

## 2. Architecture Overview

### 2.1 Component Diagram

```mermaid
graph TB
    subgraph "Metadata Domain"
        MS[Metadata Service<br/>Spring Boot] --> PG[(schema_metadata<br/>PostgreSQL)]
        SE[SDUI Engine<br/>Spring Boot] --> MS
        SE --> RD[(Redis Cache)]
        MS --> KF[Kafka: metadata.definition.updated]
        SE --> KF
    end

    subgraph "Consumers"
        AS[Admin Studio<br/>Angular] --> MS
        AS --> SE
        CP[Citizen Portal] --> SE
        WF[Workflow Engine] --> MS
    end

    KF --> SE
```

### 2.2 ServiceDefinition Aggregate Structure

```mermaid
graph TD
    SD[ServiceDefinition<br/>Aggregate Root] --> FD[FieldDefinition<br/>1..*]
    SD --> CR[ConditionRule<br/>0..*]
    SD --> VR[ValidationRule<br/>per FieldDefinition]
    SD --> DD[DocumentDefinition<br/>0..*]
    SD --> FEE[FeeDefinition<br/>0..*]
    SD --> WD[WorkflowDefinition<br/>Reference]
    SD --> NT[NotificationTemplate<br/>References]
    FD --> LOC[LocalisedLabel<br/>EN + AR]
```

---

## 3. Component Interactions

### 3.1 Primary Flow — SDUI Descriptor Resolution

```mermaid
sequenceDiagram
    participant C as Citizen Portal
    participant GW as API Gateway
    participant SE as SDUI Engine
    participant RD as Redis
    participant MS as Metadata Service

    C->>GW: GET /api/v1/sdui/descriptor/{serviceId}?locale=ar
    GW->>GW: Validate JWT → inject X-User headers
    GW->>SE: Forward request
    SE->>RD: GET descriptor:{serviceId}:ar
    alt Cache Hit
        RD-->>SE: ComponentDescriptor[]
        SE-->>C: 200 OK ComponentDescriptor[]
    else Cache Miss
        SE->>MS: GET /api/v1/metadata/services/{serviceId}
        MS->>MS: Load ServiceDefinition + all child entities
        MS-->>SE: ServiceDefinition (full graph)
        SE->>SE: Resolve ComponentDescriptors
        SE->>SE: Apply localisation (AR labels)
        SE->>SE: Evaluate conditional rules → show/hide/required flags
        SE->>RD: SET descriptor:{serviceId}:ar EX 300
        SE-->>C: 200 OK ComponentDescriptor[]
    end
```

### 3.2 Error Flow — Invalid Service ID

```mermaid
sequenceDiagram
    participant C as Client
    participant SE as SDUI Engine

    C->>SE: GET /api/v1/sdui/descriptor/INVALID-999
    SE->>SE: ServiceDefinition not found
    SE-->>C: 404 Not Found (RFC 7807)
```

### 3.3 Cache Invalidation Flow

```mermaid
sequenceDiagram
    participant AS as Admin Studio
    participant MS as Metadata Service
    participant KF as Kafka
    participant SE as SDUI Engine
    participant RD as Redis

    AS->>MS: PUT /api/v1/metadata/services/{id}
    MS->>MS: Save new version to DB
    MS->>KF: Publish metadata.definition.updated {serviceId, version}
    KF->>SE: Consume event
    SE->>RD: DEL descriptor:{serviceId}:*
    SE-->>SE: Next request rebuilds cache
```

---

## 4. Data Overview

### 4.1 Core Data Entities

| Entity | Purpose | Key Attributes |
|--------|---------|----------------|
| ServiceDefinition | Root aggregate for a service | id, code, nameEn, nameAr, status, version |
| FieldDefinition | A single form field | id, fieldKey, fieldType, labelEn, labelAr, orderIndex, sectionId |
| ConditionRule | Show/hide/require logic | id, triggerFieldKey, operator, value, targetFieldKey, effect |
| ValidationRule | Field-level validation | id, ruleType, params, errorMessageEn, errorMessageAr |
| DocumentDefinition | Required supporting document | id, docType, allowedMimeTypes, maxSizeKb, ocrEnabled |
| FeeDefinition | Fee calculation rule | id, feeType, amount, currency, expression |
| ServiceDefinitionVersion | Snapshot for rollback | id, serviceDefinitionId, versionNumber, snapshotJson, createdAt |

### 4.2 Database Schema: `schema_metadata`
Detailed ERD in [LLD-MetadataService-v1.md](../lld/LLD-MetadataService-v1.md)

### 4.3 Kafka Events Published

| Topic | Event | Trigger |
|-------|-------|---------|
| `metadata.definition.updated` | `ServiceDefinitionUpdatedEvent` | On any ServiceDefinition save |
| `metadata.definition.published` | `ServiceDefinitionPublishedEvent` | On status change to ACTIVE |

### 4.4 Kafka Events Consumed

| Topic | Event | Action |
|-------|-------|--------|
| `metadata.definition.updated` | `ServiceDefinitionUpdatedEvent` | SDUI Engine invalidates Redis cache |

---

## 5. API Surface

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/api/v1/metadata/services` | Create ServiceDefinition | ADMIN |
| `GET` | `/api/v1/metadata/services/{id}` | Get ServiceDefinition | ADMIN, OFFICER |
| `PUT` | `/api/v1/metadata/services/{id}` | Update ServiceDefinition | ADMIN |
| `GET` | `/api/v1/metadata/services/{id}/versions` | List versions | ADMIN |
| `POST` | `/api/v1/metadata/services/{id}/rollback/{version}` | Rollback to version | ADMIN |
| `GET` | `/api/v1/sdui/descriptor/{serviceId}` | Resolve ComponentDescriptor | CITIZEN, OFFICER |
| `GET` | `/api/v1/sdui/preview/{serviceId}` | Live preview (draft) | ADMIN |

---

## 6. NFR Mapping

| NFR | Target | How Achieved |
|-----|--------|-------------|
| SDUI Resolution | P95 < 100ms | Redis cache with 5-min TTL |
| Metadata Write | P95 < 500ms | Direct PostgreSQL write + async Kafka event |
| Cache Invalidation | < 2s after publish | Kafka consumer in SDUI Engine |
| Availability | 99.9% | Redis Sentinel 3-node; Patroni PostgreSQL HA |
| Version Retention | Unlimited | Snapshot stored in ServiceDefinitionVersion table |

---

## 7. Dependencies

### 7.1 Upstream
| Service | Interface | Data Consumed |
|---------|-----------|--------------|
| IAM Service | X-User headers from Gateway | User identity, ADMIN role check |

### 7.2 Downstream
| Service | Interface | Data Provided |
|---------|-----------|--------------|
| SDUI Engine | REST (internal) | ServiceDefinition full graph |
| Workflow Engine | REST | WorkflowDefinition metadata |
| Notification Service | REST | NotificationTemplate metadata |
| Admin Studio | REST | Full CRUD on all metadata entities |
| Audit Service | Kafka | metadata.definition.updated events |

---

## 8. Security Considerations

- **Authentication:** JWT validated by API Gateway; X-User-Roles forwarded
- **Authorisation:** Write operations require ADMIN role; reads require ADMIN or OFFICER
- **Data Sensitivity:** Service configurations are INTERNAL; no PII stored in metadata
- **Audit:** All writes to ServiceDefinition produce Kafka events consumed by Audit Service
- **PII Handling:** No PII in metadata entities; EN/AR labels are structural, not personal

---

## 9. Open Questions

| # | Question | Owner | Due Date | Status |
|---|----------|-------|----------|--------|
| 1 | Should ConditionRules support cross-service references? | Architect | Sprint 2 | Open |
| 2 | Max number of FieldDefinitions per ServiceDefinition? (pagination?) | Tech Lead | Sprint 2 | Open |

---

## 10. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-07 | Solution Architect | Initial draft |
