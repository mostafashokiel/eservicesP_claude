# LLD-AuditService-v1: Audit Service

> **Document Type:** Low-Level Design
> **Service:** audit-service
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-Platform-Overview-v1.md](../hld/HLD-Platform-Overview-v1.md)
> **Jira Epic:** MESP-181

---

## 1. Class Diagram

```mermaid
classDiagram
    class AuditEntry {
        +String id
        +String eventId
        +String eventType
        +String domain
        +String resourceId
        +String resourceType
        +String actorId
        +String actorRole
        +String actionType
        +Object beforeSnapshot
        +Object afterSnapshot
        +String previousHash
        +String entryHash
        +Instant occurredAt
        +Instant indexedAt
    }

    class AuditEventConsumer {
        +consume(ConsumerRecord record)
        -buildAuditEntry(DomainEvent event)
        -computeHash(AuditEntry entry, String previousHash)
        -indexToElasticsearch(AuditEntry entry)
    }

    class HashChainService {
        +computeEntryHash(AuditEntry entry) String
        +verifyChain(String resourceId, String resourceType) ChainVerificationResult
        -getLastHash(String resourceId) String
        -sha256(String input) String
    }

    class AuditSearchService {
        +search(AuditSearchQuery query) Page~AuditEntry~
        +export(AuditSearchQuery query, ExportFormat format) byte[]
    }

    AuditEventConsumer --> AuditEntry
    AuditEventConsumer --> HashChainService
    AuditSearchService --> AuditEntry
```

---

## 2. Elasticsearch Index Design

```json
// Index: audit-{yyyy.MM}  (e.g., audit-2026.03)
// Index Template: audit-template
{
  "mappings": {
    "properties": {
      "id":             { "type": "keyword" },
      "eventId":        { "type": "keyword" },
      "eventType":      { "type": "keyword" },
      "domain":         { "type": "keyword" },
      "resourceId":     { "type": "keyword" },
      "resourceType":   { "type": "keyword" },
      "actorId":        { "type": "keyword" },
      "actorRole":      { "type": "keyword" },
      "actionType":     { "type": "keyword" },
      "beforeSnapshot": { "type": "object", "enabled": false },
      "afterSnapshot":  { "type": "object", "enabled": false },
      "previousHash":   { "type": "keyword", "index": false },
      "entryHash":      { "type": "keyword" },
      "occurredAt":     { "type": "date" },
      "indexedAt":      { "type": "date" }
    }
  }
}
```

---

## 3. Hash Chain Algorithm

```
entryHash = SHA-256(previousHash + eventId + resourceId + actorId + actionType + occurredAt)
```

The `previousHash` is the `entryHash` of the most recent entry for the same `resourceId + resourceType`. The first entry for a resource uses `SHA-256("GENESIS")` as the previous hash.

---

## 4. ILM Policy (7-Year Retention)

| Phase | Trigger | Action |
|-------|---------|--------|
| Hot | Active index | Normal indexing |
| Warm | After 30 days | Shrink shards, force-merge |
| Cold | After 1 year | Move to cold tier (slower storage) |
| Delete | After 7 years | Delete index |

---

## 5. Kafka Topics Consumed

All domain topics are consumed by the Audit Service consumer group `audit-service-consumer`. Every event produces one `AuditEntry`.

| Topic Pattern | Domain |
|--------------|--------|
| `case.application.*` | Case Management |
| `metadata.definition.*` | Metadata Engine |
| `payment.transaction.*` | Payments |
| `workflow.task.*` | Workflow Engine |
| `iam.user.*` | IAM |
| `file.document.*` | File Service |

---

## 6. API Endpoints

| Method | Path | Request | Auth |
|--------|------|---------|------|
| `GET` | `/api/v1/audit/search` | `?userId&dateFrom&dateTo&actionType&resourceType&page&size` | ADMIN |
| `POST` | `/api/v1/audit/export` | `AuditExportRequest {filters, format}` | ADMIN |
| `GET` | `/api/v1/audit/verify/{resourceId}` | — | ADMIN |

---

## 7. Configuration Properties

```yaml
audit-service:
  elasticsearch:
    uris: ${ELASTICSEARCH_URIS}
    username: ${ES_USERNAME}
    password: ${ES_PASSWORD}
    index-prefix: audit
  hash-chain:
    genesis-seed: "GENESIS"
  retention:
    hot-days: 30
    warm-days: 365
    cold-days: 2555  # ~7 years
  kafka:
    bootstrap-servers: ${KAFKA_BOOTSTRAP_SERVERS}
    consumer:
      group-id: audit-service-consumer
      auto-offset-reset: earliest
```
