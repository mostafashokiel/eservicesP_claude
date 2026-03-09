# LLD-PaymentService-v1: Payment Service

> **Document Type:** Low-Level Design
> **Service:** payment-service
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-Payments-v1.md](../hld/HLD-Payments-v1.md)
> **Jira Epic:** MESP-180

---

## 1. Class Diagram

```mermaid
classDiagram
    class PaymentGatewayAdapter {
        <<interface>>
        +initiatePayment(PaymentRequest) PaymentInitiationResult
        +verifyCallback(CallbackPayload) Boolean
        +getTransactionStatus(String ref) TransactionStatus
    }

    class NoqodiAdapter {
        -NoqodiProperties props
        -RestTemplate noqodiClient
        +initiatePayment(PaymentRequest) PaymentInitiationResult
        +verifyCallback(CallbackPayload) Boolean
        -computeHmac(String data) String
        -buildRequestPayload(PaymentRequest) Map
    }

    class PaymentTransaction {
        +UUID id
        +UUID caseId
        +UUID applicantId
        +BigDecimal amount
        +String currency
        +PaymentStatus status
        +String noqodiReference
        +String idempotencyKey
        +Instant initiatedAt
        +Instant completedAt
        +Integer retryCount
    }

    class PaymentService {
        +initiatePayment(InitiatePaymentCommand) PaymentInitiationResponse
        +handleCallback(CallbackPayload) void
        +getPaymentStatus(UUID caseId) PaymentStatusResponse
        +retryPayment(UUID caseId) PaymentInitiationResponse
        -checkIdempotency(UUID caseId)
        -publishPaymentEvent(PaymentTransaction)
    }

    class PaymentReceipt {
        +UUID id
        +UUID transactionId
        +String receiptNumber
        +Instant issuedAt
        +String pdfStoragePath
    }

    PaymentGatewayAdapter <|-- NoqodiAdapter
    PaymentService --> PaymentGatewayAdapter
    PaymentService --> PaymentTransaction
    PaymentTransaction "1" -- "0..1" PaymentReceipt
```

---

## 2. Database Schema: `schema_payment`

```sql
CREATE TABLE payment_transaction (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id             UUID NOT NULL,
    applicant_id        UUID NOT NULL,
    amount              NUMERIC(12,2) NOT NULL,
    currency            VARCHAR(3) NOT NULL DEFAULT 'AED',
    status              VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    noqodi_reference    VARCHAR(255),
    hosted_page_url     TEXT,
    idempotency_key     VARCHAR(255) NOT NULL,
    retry_count         INTEGER NOT NULL DEFAULT 0,
    initiated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at        TIMESTAMPTZ,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(idempotency_key)
);

CREATE TABLE payment_receipt (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id  UUID NOT NULL REFERENCES payment_transaction(id),
    receipt_number  VARCHAR(50) NOT NULL UNIQUE,
    issued_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    pdf_path        VARCHAR(500)
);

CREATE INDEX idx_payment_case ON payment_transaction(case_id);
CREATE INDEX idx_payment_status ON payment_transaction(status);
CREATE INDEX idx_payment_noqodi_ref ON payment_transaction(noqodi_reference);
```

---

## 3. API Endpoints

| Method | Path | Request | Response | Auth |
|--------|------|---------|----------|------|
| `POST` | `/api/v1/payments/initiate` | `InitiatePaymentRequest` | `{redirectUrl}` | CITIZEN |
| `POST` | `/api/v1/payments/callback` | Noqodi callback body | 200 / 401 | Public (HMAC) |
| `GET` | `/api/v1/payments/{caseId}` | — | `PaymentStatusResponse` | CITIZEN(own), OFFICER |
| `POST` | `/api/v1/payments/{caseId}/retry` | — | `{redirectUrl}` | CITIZEN |
| `GET` | `/api/v1/citizen/payments` | `?page&size` | `Page<PaymentSummary>` | CITIZEN |
| `GET` | `/api/v1/citizen/payments/{id}/receipt` | — | PDF stream | CITIZEN |
| `GET` | `/api/v1/admin/payments/reconciliation` | `?from&to&format` | CSV / PDF | ADMIN |

---

## 4. HMAC Verification

```java
public boolean verifyCallback(String payload, String receivedHmac, String secret) {
    String computed = HmacUtils.hmacSha256Hex(secret, payload);
    return MessageDigest.isEqual(
        computed.getBytes(StandardCharsets.UTF_8),
        receivedHmac.getBytes(StandardCharsets.UTF_8)
    );
}
```

Constant-time comparison (`MessageDigest.isEqual`) prevents timing attacks.

---

## 5. Kafka Event Schemas

```json
// payment.transaction.completed
{
  "eventId": "uuid",
  "eventType": "PaymentCompletedEvent",
  "caseId": "uuid",
  "transactionId": "uuid",
  "applicantId": "uuid",
  "amount": 150.00,
  "currency": "AED",
  "noqodiReference": "string",
  "occurredAt": "ISO-8601"
}
```

---

## 6. Configuration Properties

```yaml
payment-service:
  noqodi:
    base-url: ${NOQODI_API_URL}
    merchant-id: ${NOQODI_MERCHANT_ID}
    secret-key: ${NOQODI_SECRET_KEY}
    callback-url: ${PLATFORM_BASE_URL}/api/v1/payments/callback
    timeout-ms: 10000
  retry:
    window-hours: 24
  receipt:
    pdf-template-path: classpath:templates/receipt.html
  kafka:
    bootstrap-servers: ${KAFKA_BOOTSTRAP_SERVERS}
    producer:
      topics:
        completed: payment.transaction.completed
        failed: payment.transaction.failed
```
