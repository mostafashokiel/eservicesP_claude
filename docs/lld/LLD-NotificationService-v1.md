# LLD-NotificationService-v1: Notification Service

> **Document Type:** Low-Level Design
> **Service:** notification-service
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-Notifications-v1.md](../hld/HLD-Notifications-v1.md)
> **Jira Epic:** MESP-179

---

## 1. Class Diagram

```mermaid
classDiagram
    class NotificationEventRouter {
        +route(DomainEvent event)
        -resolveTemplate(String eventType, String locale)
        -resolveRecipients(DomainEvent event)
        -checkPreferences(UUID userId, NotificationChannel channel)
    }

    class ChannelAdapter {
        <<interface>>
        +send(NotificationMessage message) DeliveryResult
        +getChannel() NotificationChannel
    }

    class EmailAdapter {
        -SmtpProperties smtpProps
        +send(NotificationMessage message) DeliveryResult
    }

    class SmsAdapter {
        -SmsGatewayProperties props
        +send(NotificationMessage message) DeliveryResult
    }

    class WhatsAppAdapter {
        +send(NotificationMessage message) DeliveryResult
    }

    class DeliveryLog {
        +UUID id
        +String eventType
        +UUID recipientId
        +String recipientAddress
        +NotificationChannel channel
        +DeliveryStatus status
        +Integer attemptCount
        +String lastError
        +Instant lastAttemptAt
        +Instant deliveredAt
    }

    class NotificationPreference {
        +UUID id
        +UUID userId
        +String eventType
        +NotificationChannel channel
        +Boolean enabled
    }

    class RetryScheduler {
        +scheduleRetry(UUID deliveryLogId, Integer attempt)
        -calculateBackoff(Integer attempt) Duration
    }

    ChannelAdapter <|-- EmailAdapter
    ChannelAdapter <|-- SmsAdapter
    ChannelAdapter <|-- WhatsAppAdapter
    NotificationEventRouter --> ChannelAdapter
    NotificationEventRouter --> DeliveryLog
    NotificationEventRouter --> RetryScheduler
    RetryScheduler --> DeliveryLog
```

---

## 2. Database Schema: `schema_notification`

```sql
CREATE TABLE delivery_log (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type          VARCHAR(100) NOT NULL,
    event_id            UUID NOT NULL,
    recipient_id        UUID NOT NULL,
    recipient_address   VARCHAR(500) NOT NULL,
    channel             VARCHAR(50) NOT NULL,
    template_id         UUID,
    rendered_subject    VARCHAR(500),
    status              VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    attempt_count       INTEGER NOT NULL DEFAULT 0,
    last_error          TEXT,
    last_attempt_at     TIMESTAMPTZ,
    delivered_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notification_preference (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL,
    event_type  VARCHAR(100) NOT NULL,
    channel     VARCHAR(50) NOT NULL,
    enabled     BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, event_type, channel)
);

CREATE INDEX idx_delivery_status ON delivery_log(status);
CREATE INDEX idx_delivery_recipient ON delivery_log(recipient_id);
CREATE INDEX idx_delivery_event ON delivery_log(event_id);
```

---

## 3. Retry Back-off Schedule

| Attempt | Delay |
|---------|-------|
| 1st retry | 30 seconds |
| 2nd retry | 2 minutes |
| 3rd retry | 10 minutes |
| Exhausted | Move to DLQ |

---

## 4. Event → Template Mapping

| Kafka Event | Template Code | Recipients |
|-------------|---------------|-----------|
| `CaseSubmittedEvent` | `CASE_SUBMITTED` | Applicant |
| `CaseStatusChangedEvent` | `CASE_STATUS_{status}` | Applicant |
| `AdditionalInfoRequestedEvent` | `CASE_INFO_REQUEST` | Applicant |
| `PaymentCompletedEvent` | `PAYMENT_RECEIPT` | Applicant |
| `WorkflowTaskCreatedEvent` | `TASK_ASSIGNED` | Officer |
| `UserCreatedEvent` | `WELCOME` | New User |

---

## 5. API Endpoints

| Method | Path | Auth |
|--------|------|------|
| `GET` | `/api/v1/notifications/preferences` | CITIZEN |
| `PUT` | `/api/v1/notifications/preferences` | CITIZEN |
| `GET` | `/api/v1/notifications/logs` | CITIZEN |
| `GET` | `/api/v1/admin/notifications/logs` | ADMIN |
| `POST` | `/api/v1/admin/notifications/retry/{id}` | ADMIN |

---

## 6. Configuration Properties

```yaml
notification-service:
  email:
    provider: smtp  # smtp | sendgrid
    smtp:
      host: ${SMTP_HOST}
      port: 587
      username: ${SMTP_USER}
      password: ${SMTP_PASSWORD}
      from-address: noreply@eservices.gov
  sms:
    provider: ${SMS_PROVIDER_URL}
    api-key: ${SMS_API_KEY}
  retry:
    max-attempts: 3
    backoff-seconds: [30, 120, 600]
  kafka:
    bootstrap-servers: ${KAFKA_BOOTSTRAP_SERVERS}
    consumer:
      group-id: notification-service-consumer
    dlq-topic: notification.dlq
  metadata-service:
    base-url: ${METADATA_SERVICE_URL}
```
