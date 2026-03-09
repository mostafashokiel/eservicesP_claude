# HLD-Notifications-v1: Notification Engine

> **Document Type:** High-Level Design
> **Domain:** Notification Engine
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **SAD Reference:** Solution Architecture Document v1.0 — Section 7
> **BRD References:** NOTIF-001 through NOTIF-007
> **Related LLDs:** [LLD-NotificationService-v1.md](../lld/LLD-NotificationService-v1.md)
> **Jira Epic:** MESP-179

---

## 1. Context & Goals

### 1.1 Purpose
The Notification Engine is a fully event-driven service that listens to Kafka domain events from Case, Payment, Workflow, and IAM services and dispatches notifications to citizens and officers via email, SMS, and WhatsApp. It never initiates business logic — it is purely reactive. All notification content is driven by templates stored in the Metadata Service, supporting EN/AR localisation.

### 1.2 Design Goals
- Zero coupling to business services — notifications triggered only via Kafka events
- Pluggable provider adapters: swap SMTP providers or SMS gateways without code changes
- Delivery reliability: 3-attempt retry with exponential back-off; DLQ for exhausted retries
- Template management via API — no notification text hardcoded in the service
- Applicant preferences respected: citizens can opt out of non-mandatory notifications

### 1.3 Non-Goals
- In-app notification bell (Phase 2)
- Push notifications to mobile (Phase 2)
- WhatsApp integration (Phase 2 — adapter interface defined in Phase 1)

---

## 2. Architecture Overview

### 2.1 Component Diagram

```mermaid
graph TB
    subgraph "Notification Domain"
        NS[Notification Service] --> PG[(schema_notification)]
        NS --> EMAIL[Email Adapter<br/>SMTP/SendGrid]
        NS --> SMS[SMS Adapter<br/>REST Gateway]
        NS --> WA[WhatsApp Adapter<br/>Phase 2]
    end

    subgraph "Event Sources"
        KF1[Kafka: case.application.*] --> NS
        KF2[Kafka: payment.transaction.*] --> NS
        KF3[Kafka: workflow.task.*] --> NS
        KF4[Kafka: iam.user.*] --> NS
    end

    subgraph "Templates"
        MS[Metadata Service<br/>NotificationTemplates] --> NS
    end

    DLQ[Kafka DLQ<br/>notification.dlq] --> NS
```

---

## 3. Component Interactions

### 3.1 Primary Flow — Notification Dispatch

```mermaid
sequenceDiagram
    participant KF as Kafka
    participant NS as Notification Service
    participant MS as Metadata Service
    participant PREF as Preference Store
    participant PROV as Channel Provider
    participant PG as PostgreSQL

    KF->>NS: case.application.status_changed {caseId, status, applicantId}
    NS->>MS: GET /metadata/notification-templates?event=CASE_STATUS_CHANGED&locale=ar
    MS-->>NS: NotificationTemplate {subject, body with variables}
    NS->>PREF: GET preferences for applicantId
    PREF-->>NS: {channels: [EMAIL, SMS]}
    NS->>NS: Render template with event variables
    NS->>PROV: Send via Email + SMS
    alt Delivery Success
        PROV-->>NS: 200 OK
        NS->>PG: INSERT delivery_log {status: DELIVERED}
    else Delivery Failure
        PROV-->>NS: Error
        NS->>PG: INSERT delivery_log {status: FAILED, attempt: 1}
        NS->>NS: Schedule retry (exponential back-off)
    end
```

### 3.2 Retry & DLQ Flow

```mermaid
sequenceDiagram
    participant NS as Notification Service
    participant PROV as Provider
    participant PG as PostgreSQL
    participant DLQ as Kafka DLQ

    NS->>PROV: Attempt 1 — FAILED
    NS->>NS: Wait 30s
    NS->>PROV: Attempt 2 — FAILED
    NS->>NS: Wait 2min
    NS->>PROV: Attempt 3 — FAILED
    NS->>PG: UPDATE delivery_log {status: EXHAUSTED}
    NS->>DLQ: Publish notification.dlq {originalEvent, attempts, lastError}
```

---

## 4. Data Overview

### 4.1 Core Data Entities

| Entity | Purpose | Key Attributes |
|--------|---------|----------------|
| DeliveryLog | Record of each notification attempt | id, eventType, recipientId, channel, status, attempts, lastError |
| NotificationPreference | User channel opt-in/out | userId, eventType, channel, enabled |

### 4.2 Kafka Events Consumed

| Topic | Event | Notification Sent |
|-------|-------|-------------------|
| `case.application.submitted` | `CaseSubmittedEvent` | Submission confirmation to citizen |
| `case.application.status_changed` | `CaseStatusChangedEvent` | Status update to citizen |
| `case.application.info_requested` | `AdditionalInfoRequestedEvent` | Info request to citizen |
| `payment.transaction.completed` | `PaymentCompletedEvent` | Receipt to citizen |
| `workflow.task.created` | `WorkflowTaskCreatedEvent` | Task assignment to officer |
| `iam.user.created` | `UserCreatedEvent` | Welcome email to new user |

---

## 5. API Surface

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/api/v1/notifications/preferences` | Get my preferences | CITIZEN |
| `PUT` | `/api/v1/notifications/preferences` | Update preferences | CITIZEN |
| `GET` | `/api/v1/notifications/logs` | My delivery history | CITIZEN |
| `GET` | `/api/v1/admin/notifications/logs` | All delivery logs | ADMIN |
| `POST` | `/api/v1/admin/notifications/retry/{id}` | Manual retry from DLQ | ADMIN |

---

## 6. NFR Mapping

| NFR | Target | How Achieved |
|-----|--------|-------------|
| Delivery Latency | < 30s after event | Kafka consumer + async dispatch |
| Retry on Failure | 3 attempts | Exponential back-off: 30s / 2min / 10min |
| DLQ Monitoring | Alert on DLQ messages | Grafana alert on `notification.dlq` consumer lag > 0 |
| Template Rendering | < 50ms | Template cache in Redis; Mustache/Freemarker rendering |

---

## 7. Dependencies

### 7.1 Upstream
| Service | Interface | Data |
|---------|-----------|------|
| All domain services | Kafka | Domain lifecycle events |
| Metadata Service | REST | NotificationTemplate content |

### 7.2 Downstream
| Service | Interface | Data |
|---------|-----------|------|
| Email Provider | SMTP/REST | Rendered email content |
| SMS Gateway | REST | Rendered SMS text |
| Audit Service | Kafka | notification.delivered / notification.failed |

---

## 8. Security Considerations

- **PII in Transit:** Email/SMS content contains PII; TLS required for all provider connections
- **Template Injection:** Template variables are escaped before rendering to prevent injection
- **Unsubscribe:** Mandatory unsubscribe link in all non-transactional emails (GDPR)

---

## 9. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-07 | Solution Architect | Initial draft |
