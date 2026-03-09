# HLD-{Domain}-v{N}: {Title}

> **Document Type:** High-Level Design  
> **Domain:** {Domain Name}  
> **Version:** {N}.0  
> **Status:** Draft | In Review | Approved  
> **Author:** {Name / Role}  
> **Date:** {YYYY-MM-DD}  
> **SAD Reference:** Solution Architecture Document v1.0 — Section {N}  
> **BRD References:** {comma-separated requirement IDs e.g. CM-001, CM-002}  
> **Related LLDs:** [LLD-{ServiceName}-v1.md](../lld/LLD-{ServiceName}-v1.md)  
> **Jira Epic:** MESP-EPIC-{N}  

---

## 1. Context & Goals

### 1.1 Purpose
{2-3 paragraphs describing what this domain does, why it exists, and what problem it solves.}

### 1.2 Design Goals
- {Goal 1 — e.g., Enable metadata-driven form rendering without frontend redeployment}
- {Goal 2}
- {Goal 3}

### 1.3 Non-Goals (Out of Scope)
- {What this domain explicitly does NOT do}

---

## 2. Architecture Overview

### 2.1 Component Diagram
```mermaid
graph TB
    subgraph "{Domain Name}"
        A[Service A] --> B[(Database)]
        A --> C[Kafka Topic]
        D[Service B] --> A
    end
    External[External Actor] --> A
```

### 2.2 Context Diagram
```mermaid
graph LR
    Actor([User / System]) --> This["{Domain Service}"]
    This --> Downstream1["{Downstream Service 1}"]
    This --> Downstream2["{Downstream Service 2}"]
    This --> DB[(PostgreSQL)]
    This --> K[Kafka]
```

---

## 3. Component Interactions

### 3.1 Primary Flow — {Happy Path Name}
```mermaid
sequenceDiagram
    participant A as Actor
    participant GW as API Gateway
    participant SVC as {Service}
    participant DB as PostgreSQL
    participant K as Kafka

    A->>GW: {Request}
    GW->>SVC: {Forwarded request}
    SVC->>DB: {DB operation}
    SVC->>K: Publish {EventName}
    SVC-->>A: {Response}
```

### 3.2 Error Flow — {Primary Error Scenario}
```mermaid
sequenceDiagram
    participant A as Actor
    participant SVC as {Service}

    A->>SVC: {Request with invalid data}
    SVC->>SVC: Validation fails
    SVC-->>A: 400 Bad Request (RFC 7807)
```

---

## 4. Data Overview

### 4.1 Core Data Entities
| Entity | Purpose | Key Attributes |
|--------|---------|----------------|
| {Entity1} | {Purpose} | {id, name, status, ...} |
| {Entity2} | {Purpose} | {id, ...} |

### 4.2 Database Schema (Schema Name: `schema_{domain}`)
{Brief description — detailed ERD in LLD}

### 4.3 Kafka Events Published
| Topic | Event | Trigger |
|-------|-------|---------|
| `{domain}.{entity}.events` | `{EntityAction}Event` | {When it fires} |

### 4.4 Kafka Events Consumed
| Topic | Event | Action |
|-------|-------|--------|
| `{domain}.{entity}.events` | `{EntityAction}Event` | {What this service does with it} |

---

## 5. API Surface

### 5.1 Exposed APIs (summary — full spec in LLD)
| Method | Path | Description | Auth Required |
|--------|------|-------------|---------------|
| `POST` | `/api/v1/{resource}` | {Create resource} | Yes — {roles} |
| `GET` | `/api/v1/{resource}/{id}` | {Get resource} | Yes — {roles} |
| `PUT` | `/api/v1/{resource}/{id}` | {Update resource} | Yes — {roles} |
| `DELETE` | `/api/v1/{resource}/{id}` | {Delete / deactivate} | Yes — {roles} |

---

## 6. NFR Mapping

| NFR | Target | How Achieved |
|-----|--------|-------------|
| Performance | P95 < {X}ms | {Caching strategy, async pattern, etc.} |
| Availability | 99.9% | {HA mechanism} |
| Security | RBAC + TLS | {Specific controls} |
| Scalability | {Metric} | {Horizontal scaling approach} |

---

## 7. Dependencies

### 7.1 Upstream (this domain consumes)
| Service / System | Interface | Data Consumed |
|-----------------|-----------|--------------|
| {IAM Service} | REST API (X-User headers) | {User identity, roles} |
| {Metadata Service} | REST API | {Service configuration} |

### 7.2 Downstream (other services consume this domain)
| Service / System | Interface | Data Provided |
|-----------------|-----------|--------------|
| {Notification Service} | Kafka | {Domain events} |
| {Audit Service} | Kafka | {All mutation events} |

---

## 8. Security Considerations

- **Authentication:** {How requests are authenticated}
- **Authorisation:** {Which RBAC roles can access which operations}
- **Data Sensitivity:** {Classification of data handled — RESTRICTED / CONFIDENTIAL}
- **Audit:** {What is logged to the audit trail}
- **PII Handling:** {How personal data is masked in logs}

---

## 9. Open Questions

| # | Question | Owner | Due Date | Status |
|---|----------|-------|----------|--------|
| 1 | {Question} | {Name} | {Date} | Open / Resolved |

---

## 10. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | {Date} | {Author} | Initial draft |
