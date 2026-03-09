# HLD-CaseManagement-v1: Case Management & Application Lifecycle

> **Document Type:** High-Level Design
> **Domain:** Case Management
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **SAD Reference:** Solution Architecture Document v1.0 — Section 4
> **BRD References:** CM-001 through CM-010
> **Related LLDs:** [LLD-CaseService-v1.md](../lld/LLD-CaseService-v1.md)
> **Jira Epic:** MESP-176

---

## 1. Context & Goals

### 1.1 Purpose
The Case Management domain handles the full lifecycle of a citizen's service application — from initial submission through officer processing to final outcome. It is the operational heart of the platform. Every citizen interaction (form submission, document upload, payment, status check) ultimately creates or modifies a Case. Officers review, request additional information, approve, or reject cases through the Officer Dashboard.

The domain is built around the Case aggregate root, which owns a state machine ensuring that only valid transitions are allowed. All state changes are published to Kafka for downstream services (Workflow Engine, Notification, Audit) to consume.

### 1.2 Design Goals
- Metadata-driven validation at submission time (no hardcoded field rules)
- Strict state machine: only valid transitions are permitted
- CQRS: write model (Case aggregate) and read model (denormalised CaseSummary) are separate
- All mutations produce Kafka events — the Case Service never calls other services synchronously
- SLA tracking built into the read model for officer dashboard display

### 1.3 Non-Goals
- Workflow step execution (Workflow Engine's responsibility)
- Payment processing (Payment Service)
- Sending notifications (Notification Service consumes Kafka events)
- Document storage (File Service)

---

## 2. Architecture Overview

### 2.1 Component Diagram

```mermaid
graph TB
    subgraph "Case Domain"
        CS[Case Service<br/>Write Side] --> PGW[(schema_case<br/>Write DB)]
        CS --> KF[Kafka: case.application.events]
        CP[Case Projector<br/>Read Side] --> KF
        CP --> PGR[(schema_case_read<br/>Read DB)]
        CS --> MS[Metadata Service<br/>Validation]
        CS --> FS[File Service<br/>Document links]
    end

    subgraph "Consumers"
        CIT[Citizen Portal] --> CS
        OD[Officer Dashboard] --> PGR
        WF[Workflow Engine] --> KF
        NS[Notification Service] --> KF
        AUD[Audit Service] --> KF
    end
```
### 2.2 Case State Machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Citizen starts form
    DRAFT --> SUBMITTED : Citizen submits
    SUBMITTED --> IN_REVIEW : Officer picks up
    IN_REVIEW --> ADDITIONAL_INFO_REQUESTED : Officer requests info
    ADDITIONAL_INFO_REQUESTED --> IN_REVIEW : Citizen responds
    IN_REVIEW --> PAYMENT_PENDING : Fee required
    PAYMENT_PENDING --> IN_REVIEW : Payment confirmed
    IN_REVIEW --> APPROVED : Officer approves
    IN_REVIEW --> REJECTED : Officer rejects
    APPROVED --> CLOSED : Certificate issued
    REJECTED --> CLOSED : Rejection letter sent
    IN_REVIEW --> ESCALATED : SLA breached
    ESCALATED --> IN_REVIEW : Escalation resolved
```

---

## 3. Component Interactions

### 3.1 Primary Flow — Case Submission

```mermaid
sequenceDiagram
    participant C as Citizen Portal
    participant GW as API Gateway
    participant CS as Case Service
    participant MS as Metadata Service
    participant PG as PostgreSQL
    participant KF as Kafka

    C->>GW: POST /api/v1/cases {serviceId, formData, documents}
    GW->>GW: Validate JWT
    GW->>CS: Forward + X-User headers
    CS->>MS: GET /metadata/services/{serviceId}/validation-rules
    MS-->>CS: ValidationRules[]
    CS->>CS: Validate formData against rules
    alt Validation fails
        CS-->>C: 400 Bad Request (RFC 7807, field errors)
    else Validation passes
        CS->>PG: INSERT case (SUBMITTED state)
        CS->>KF: Publish case.application.submitted
        CS-->>C: 201 Created {caseId, referenceNumber}
    end
```

### 3.2 Primary Flow — CQRS Read Projection

```mermaid
sequenceDiagram
    participant CS as Case Service
    participant KF as Kafka
    participant PROJ as Case Projector
    participant RDB as Read DB

    CS->>KF: case.application.status_changed
    KF->>PROJ: Consume event
    PROJ->>RDB: UPSERT case_summary {caseId, status, slaDeadline, ...}
```

### 3.3 Error Flow — Invalid State Transition

```mermaid
sequenceDiagram
    participant OFF as Officer
    participant CS as Case Service

    OFF->>CS: PUT /api/v1/cases/{id}/transitions {targetStatus: APPROVED}
    CS->>CS: Check: DRAFT → APPROVED not allowed
    CS-->>OFF: 409 Conflict (RFC 7807) "Invalid transition from DRAFT to APPROVED"
```

---

## 4. Data Overview

### 4.1 Core Data Entities

| Entity | Purpose | Key Attributes |
|--------|---------|----------------|
| Case | Aggregate root for an application | id, referenceNumber, serviceId, applicantId, status, version |
| CaseFormData | Submitted field values (JSON) | caseId, fieldKey, value, submittedAt |
| CaseDocument | Link to uploaded files | caseId, documentDefinitionId, fileId, status, ocrStatus |
| CaseNote | Officer notes on a case | caseId, authorId, content, createdAt |
| CaseStatusHistory | Audit trail of transitions | caseId, fromStatus, toStatus, changedBy, reason, changedAt |
| CaseSummary (read) | Denormalised view for dashboards | caseId, applicantName, serviceCode, status, slaDeadline, officerId |

### 4.2 Database Schema: `schema_case`
Detailed ERD in [LLD-CaseService-v1.md](../lld/LLD-CaseService-v1.md)

### 4.3 Kafka Events Published

| Topic | Event | Trigger |
|-------|-------|---------|
| `case.application.submitted` | `CaseSubmittedEvent` | New case created |
| `case.application.status_changed` | `CaseStatusChangedEvent` | Any status transition |
| `case.application.info_requested` | `AdditionalInfoRequestedEvent` | Officer requests info |
| `case.application.closed` | `CaseClosedEvent` | Case reaches APPROVED or REJECTED final state |

### 4.4 Kafka Events Consumed

| Topic | Event | Action |
|-------|-------|--------|
| `payment.transaction.completed` | `PaymentCompletedEvent` | Transition case from PAYMENT_PENDING → IN_REVIEW |
| `workflow.task.completed` | `WorkflowTaskCompletedEvent` | May trigger automatic case transition |

---

## 5. API Surface

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/api/v1/cases` | Submit new case | CITIZEN |
| `GET` | `/api/v1/cases/{id}` | Get case detail | CITIZEN (own), OFFICER, ADMIN |
| `PUT` | `/api/v1/cases/{id}/transitions` | Transition case status | OFFICER, ADMIN |
| `POST` | `/api/v1/cases/{id}/info-request` | Request additional info | OFFICER |
| `POST` | `/api/v1/cases/{id}/notes` | Add officer note | OFFICER |
| `GET` | `/api/v1/cases` | List cases (officer queue) | OFFICER, ADMIN |
| `POST` | `/api/v1/cases/bulk-action` | Bulk approve/reject/escalate | OFFICER, ADMIN |
| `GET` | `/api/v1/cases/search` | Search cases | OFFICER, ADMIN |
| `GET` | `/api/v1/citizen/cases` | Citizen's own case list | CITIZEN |

---

## 6. NFR Mapping

| NFR | Target | How Achieved |
|-----|--------|-------------|
| Submission Response | P95 < 1s | Async Kafka publish; synchronous validation only |
| Officer Case List | P95 < 300ms | CQRS read model on denormalised table with indexes |
| State Machine Safety | Zero invalid transitions | Optimistic locking (version field) + state machine guard |
| Availability | 99.9% | Patroni HA PostgreSQL; Kafka 3-node replication |
| Concurrent Submissions | 500 TPS | HPA on Case Service pods; HikariCP pool tuning |

---

## 7. Dependencies

### 7.1 Upstream
| Service | Interface | Data Consumed |
|---------|-----------|--------------|
| Metadata Service | REST | ServiceDefinition validation rules at submission |
| File Service | REST | Document upload links stored in CaseDocument |
| IAM Service | X-User headers | Applicant ID, Officer role |
| Payment Service | Kafka | payment.transaction.completed event |

### 7.2 Downstream
| Service | Interface | Data Provided |
|---------|-----------|--------------|
| Workflow Engine | Kafka | case.application.submitted / status_changed |
| Notification Service | Kafka | All case lifecycle events |
| Audit Service | Kafka | All case events |

---

## 8. Security Considerations

- **Authentication:** JWT required; citizens can only access their own cases (applicantId = tokenSubject check)
- **Authorisation:** OFFICER role required for transitions; CITIZEN can only read own cases
- **Data Sensitivity:** Case data is CONFIDENTIAL; formData may contain PII
- **Audit:** Every status transition and note recorded in CaseStatusHistory and Kafka audit stream
- **PII Handling:** applicantName masked in application logs; full data only in encrypted DB

---

## 9. Open Questions

| # | Question | Owner | Due Date | Status |
|---|----------|-------|----------|--------|
| 1 | Should DRAFT cases expire after N days? | Product Owner | Sprint 4 | Open |
| 2 | Is there a maximum number of info-request rounds per case? | Product Owner | Sprint 4 | Open |

---

## 10. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-07 | Solution Architect | Initial draft |
