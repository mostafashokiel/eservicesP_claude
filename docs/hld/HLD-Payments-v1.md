# HLD-Payments-v1: Payment Integration (Noqodi)

> **Document Type:** High-Level Design
> **Domain:** Payment Integration
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **SAD Reference:** Solution Architecture Document v1.0 — Section 8
> **BRD References:** PAY-001 through PAY-007
> **Related LLDs:** [LLD-PaymentService-v1.md](../lld/LLD-PaymentService-v1.md)
> **Jira Epic:** MESP-180

---

## 1. Context & Goals

### 1.1 Purpose
The Payment Service integrates the platform with the Noqodi payment gateway, allowing citizens to pay service fees as part of their application workflow. The service is designed around a `PaymentGatewayAdapter` interface so the gateway can be swapped without changing business logic. All payment events are published to Kafka to drive workflow transitions and notifications.

### 1.2 Design Goals
- Gateway-agnostic: `PaymentGatewayAdapter` interface; `NoqodiAdapter` as Phase 1 implementation
- Idempotent payment creation: prevent duplicate charges on network retries
- HMAC signature verification on all Noqodi callbacks
- Reconciliation reports generated automatically (daily/monthly)
- Citizens can retry failed payments within a configurable window

### 1.3 Non-Goals
- Refunds (Phase 2)
- Multiple simultaneous payment gateways (Phase 2)
- Cryptocurrency or digital wallet payments

---

## 2. Architecture Overview

### 2.1 Component Diagram

```mermaid
graph TB
    subgraph "Payment Domain"
        PS[Payment Service] --> PG[(schema_payment)]
        PS --> NOQ[Noqodi Adapter]
        PS --> KF[Kafka: payment.transaction.*]
    end

    subgraph "Flows"
        CP[Citizen Portal] --> PS
        NOQ --> NOQAPI[Noqodi API<br/>External]
        NOQAPI --> PS
    end

    subgraph "Consumers"
        WF[Workflow Engine] --> KF
        NS[Notification Service] --> KF
        AUD[Audit Service] --> KF
    end
```

### 2.2 Payment State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING : initiate()
    PENDING --> REDIRECTED : URL generated, citizen redirected
    REDIRECTED --> COMPLETED : Callback: SUCCESS
    REDIRECTED --> FAILED : Callback: FAILURE / Timeout
    FAILED --> PENDING : Citizen retries (within window)
    COMPLETED --> [*]
    FAILED --> EXPIRED : Retry window closed
```

---

## 3. Component Interactions

### 3.1 Primary Flow — Payment Initiation

```mermaid
sequenceDiagram
    participant C as Citizen Portal
    participant GW as API Gateway
    participant PS as Payment Service
    participant NOQ as Noqodi API
    participant PG as PostgreSQL
    participant KF as Kafka

    C->>GW: POST /api/v1/payments/initiate {caseId, amount, currency}
    GW->>PS: Forward + X-User headers
    PS->>PS: Check idempotency key (caseId)
    PS->>PG: INSERT payment_transaction {status: PENDING}
    PS->>NOQ: POST /payment/create {amount, currency, callbackUrl, referenceId}
    NOQ-->>PS: {hostedPageUrl, transactionRef}
    PS->>PG: UPDATE payment_transaction {status: REDIRECTED, noqodiRef}
    PS-->>C: 200 OK {redirectUrl}
    C->>NOQ: Citizen browser redirected to hosted page
```

### 3.2 Primary Flow — Payment Callback

```mermaid
sequenceDiagram
    participant NOQ as Noqodi
    participant PS as Payment Service
    participant PG as PostgreSQL
    participant KF as Kafka

    NOQ->>PS: POST /api/v1/payments/callback {transactionRef, status, hmacSignature}
    PS->>PS: Verify HMAC signature
    alt Invalid Signature
        PS-->>NOQ: 401 Unauthorized
    else Valid
        PS->>PG: UPDATE payment_transaction {status: COMPLETED/FAILED}
        PS->>KF: Publish payment.transaction.completed / .failed
        PS-->>NOQ: 200 OK
    end
```

---

## 4. Data Overview

### 4.1 Core Data Entities

| Entity | Purpose | Key Attributes |
|--------|---------|----------------|
| PaymentTransaction | Single payment attempt | id, caseId, applicantId, amount, currency, status, noqodiRef, idempotencyKey |
| PaymentReceipt | Issued receipt for completed payments | id, transactionId, receiptNumber, issuedAt, pdfPath |

### 4.2 Kafka Events Published

| Topic | Event | Trigger |
|-------|-------|---------|
| `payment.transaction.completed` | `PaymentCompletedEvent` | Noqodi callback SUCCESS |
| `payment.transaction.failed` | `PaymentFailedEvent` | Noqodi callback FAILURE |

---

## 5. API Surface

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/api/v1/payments/initiate` | Initiate payment | CITIZEN |
| `POST` | `/api/v1/payments/callback` | Noqodi callback webhook | Public (HMAC verified) |
| `GET` | `/api/v1/payments/{caseId}` | Get payment status | CITIZEN (own), OFFICER |
| `GET` | `/api/v1/citizen/payments` | Payment history | CITIZEN |
| `GET` | `/api/v1/citizen/payments/{id}/receipt` | Download receipt PDF | CITIZEN |
| `GET` | `/api/v1/admin/payments/reconciliation` | Reconciliation report | ADMIN |

---

## 6. NFR Mapping

| NFR | Target | How Achieved |
|-----|--------|-------------|
| Idempotency | Zero duplicate charges | Unique index on (caseId, status=PENDING); idempotency key check |
| Callback Latency | < 500ms | Synchronous DB write + async Kafka publish |
| HMAC Verification | 100% of callbacks | Constant-time HMAC comparison; reject without signature |
| Retry Window | Configurable (default 24h) | `payment.retry.window.hours` config property |

---

## 7. Dependencies

### 7.1 Upstream
| Service | Interface | Data |
|---------|-----------|------|
| Case Service | Kafka | Case fee amount from FeeDefinition |
| Noqodi | REST API (external) | Hosted payment page URL, callback |

### 7.2 Downstream
| Service | Interface | Data |
|---------|-----------|------|
| Workflow Engine | Kafka | payment.transaction.completed signals |
| Notification Service | Kafka | Receipt notification trigger |
| Audit Service | Kafka | All payment events |

---

## 8. Security Considerations

- **HMAC Verification:** All callbacks verified with Noqodi-shared secret using SHA-256
- **PCI Scope:** Platform never stores card data; all payment data captured by Noqodi hosted page
- **Idempotency:** Prevent replay attacks by checking idempotency key before creating transactions
- **Callback Endpoint:** Rate-limited to Noqodi IP range; no JWT required (HMAC is auth)

---

## 9. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-07 | Solution Architect | Initial draft |
