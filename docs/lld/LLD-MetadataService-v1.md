# LLD-MetadataService-v1: Metadata Service

> **Document Type:** Low-Level Design
> **Service:** metadata-service
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-MetadataEngine-v1.md](../hld/HLD-MetadataEngine-v1.md)
> **Jira Epic:** MESP-174

---

## 1. Class Diagram

```mermaid
classDiagram
    class ServiceDefinition {
        +UUID id
        +String code
        +String nameEn
        +String nameAr
        +ServiceStatus status
        +Integer version
        +List~FieldDefinition~ fields
        +List~ConditionRule~ conditionRules
        +List~DocumentDefinition~ documentDefinitions
        +List~FeeDefinition~ feeDefinitions
        +UUID workflowDefinitionId
        +publish()
        +retire()
        +addField(FieldDefinition)
        +removeField(UUID fieldId)
    }

    class FieldDefinition {
        +UUID id
        +String fieldKey
        +FieldType fieldType
        +String labelEn
        +String labelAr
        +String placeholderEn
        +String placeholderAr
        +Integer orderIndex
        +String sectionId
        +Boolean required
        +List~ValidationRule~ validationRules
    }

    class ConditionRule {
        +UUID id
        +String triggerFieldKey
        +ConditionOperator operator
        +String triggerValue
        +String targetFieldKey
        +ConditionEffect effect
    }

    class ValidationRule {
        +UUID id
        +ValidationType ruleType
        +Map~String,Object~ params
        +String errorMessageEn
        +String errorMessageAr
    }

    class DocumentDefinition {
        +UUID id
        +String docType
        +String nameEn
        +String nameAr
        +List~String~ allowedMimeTypes
        +Integer maxSizeKb
        +Boolean ocrEnabled
        +Boolean required
    }

    class FeeDefinition {
        +UUID id
        +FeeType feeType
        +BigDecimal amount
        +String currency
        +String expression
    }

    class ServiceDefinitionVersion {
        +UUID id
        +UUID serviceDefinitionId
        +Integer versionNumber
        +String snapshotJson
        +Instant createdAt
        +String createdBy
    }

    ServiceDefinition "1" *-- "0..*" FieldDefinition
    ServiceDefinition "1" *-- "0..*" ConditionRule
    ServiceDefinition "1" *-- "0..*" DocumentDefinition
    ServiceDefinition "1" *-- "0..*" FeeDefinition
    FieldDefinition "1" *-- "0..*" ValidationRule
    ServiceDefinition "1" -- "0..*" ServiceDefinitionVersion
```

---

## 2. Database Schema: `schema_metadata`

```sql
-- Core service definition
CREATE TABLE service_definition (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code            VARCHAR(100) NOT NULL UNIQUE,
    name_en         VARCHAR(255) NOT NULL,
    name_ar         VARCHAR(255) NOT NULL,
    description_en  TEXT,
    description_ar  TEXT,
    status          VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
    version         INTEGER NOT NULL DEFAULT 1,
    workflow_def_id UUID,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      VARCHAR(100) NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by      VARCHAR(100) NOT NULL
);

CREATE TABLE field_definition (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_def_id  UUID NOT NULL REFERENCES service_definition(id),
    field_key       VARCHAR(100) NOT NULL,
    field_type      VARCHAR(50) NOT NULL,
    label_en        VARCHAR(255) NOT NULL,
    label_ar        VARCHAR(255) NOT NULL,
    placeholder_en  VARCHAR(255),
    placeholder_ar  VARCHAR(255),
    order_index     INTEGER NOT NULL DEFAULT 0,
    section_id      VARCHAR(100),
    required        BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      VARCHAR(100) NOT NULL,
    UNIQUE(service_def_id, field_key)
);

CREATE TABLE validation_rule (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    field_def_id    UUID NOT NULL REFERENCES field_definition(id),
    rule_type       VARCHAR(50) NOT NULL,
    params          JSONB,
    error_msg_en    VARCHAR(500),
    error_msg_ar    VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      VARCHAR(100) NOT NULL
);

CREATE TABLE condition_rule (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_def_id      UUID NOT NULL REFERENCES service_definition(id),
    trigger_field_key   VARCHAR(100) NOT NULL,
    operator            VARCHAR(50) NOT NULL,
    trigger_value       VARCHAR(255),
    target_field_key    VARCHAR(100) NOT NULL,
    effect              VARCHAR(50) NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by          VARCHAR(100) NOT NULL
);

CREATE TABLE document_definition (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_def_id      UUID NOT NULL REFERENCES service_definition(id),
    doc_type            VARCHAR(100) NOT NULL,
    name_en             VARCHAR(255) NOT NULL,
    name_ar             VARCHAR(255) NOT NULL,
    allowed_mime_types  TEXT[] NOT NULL,
    max_size_kb         INTEGER NOT NULL DEFAULT 5120,
    ocr_enabled         BOOLEAN NOT NULL DEFAULT FALSE,
    required            BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by          VARCHAR(100) NOT NULL
);

CREATE TABLE fee_definition (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_def_id  UUID NOT NULL REFERENCES service_definition(id),
    fee_type        VARCHAR(50) NOT NULL,
    amount          NUMERIC(12,2),
    currency        VARCHAR(3) NOT NULL DEFAULT 'AED',
    expression      VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      VARCHAR(100) NOT NULL
);

CREATE TABLE service_definition_version (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_def_id      UUID NOT NULL REFERENCES service_definition(id),
    version_number      INTEGER NOT NULL,
    snapshot_json       JSONB NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by          VARCHAR(100) NOT NULL,
    UNIQUE(service_def_id, version_number)
);

-- Indexes
CREATE INDEX idx_field_def_service ON field_definition(service_def_id);
CREATE INDEX idx_condition_rule_service ON condition_rule(service_def_id);
CREATE INDEX idx_doc_def_service ON document_definition(service_def_id);
CREATE INDEX idx_fee_def_service ON fee_definition(service_def_id);
```

---

## 3. API Endpoints

### 3.1 ServiceDefinition CRUD

| Method | Path | Request Body | Response | Status Codes |
|--------|------|-------------|----------|-------------|
| `POST` | `/api/v1/metadata/services` | `CreateServiceDefinitionRequest` | `ServiceDefinitionResponse` | 201, 400, 409 |
| `GET` | `/api/v1/metadata/services/{id}` | — | `ServiceDefinitionResponse` | 200, 404 |
| `GET` | `/api/v1/metadata/services` | `?page&size&status` | `Page<ServiceDefinitionSummary>` | 200 |
| `PUT` | `/api/v1/metadata/services/{id}` | `UpdateServiceDefinitionRequest` | `ServiceDefinitionResponse` | 200, 400, 404, 409 |
| `POST` | `/api/v1/metadata/services/{id}/publish` | — | `ServiceDefinitionResponse` | 200, 404, 422 |
| `GET` | `/api/v1/metadata/services/{id}/versions` | — | `List<ServiceDefinitionVersionSummary>` | 200, 404 |
| `POST` | `/api/v1/metadata/services/{id}/rollback/{version}` | — | `ServiceDefinitionResponse` | 200, 404 |

### 3.2 FieldDefinition CRUD

| Method | Path | Response | Status Codes |
|--------|------|----------|-------------|
| `POST` | `/api/v1/metadata/services/{id}/fields` | `FieldDefinitionResponse` | 201, 400, 404 |
| `PUT` | `/api/v1/metadata/services/{id}/fields/{fieldId}` | `FieldDefinitionResponse` | 200, 400, 404 |
| `DELETE` | `/api/v1/metadata/services/{id}/fields/{fieldId}` | — | 204, 404 |
| `PUT` | `/api/v1/metadata/services/{id}/fields/reorder` | `ReorderFieldsRequest` | 200 |

---

## 4. Key Configuration Properties

```yaml
metadata-service:
  cache:
    descriptor-ttl-seconds: 300
  versioning:
    max-versions-per-service: 50
  kafka:
    bootstrap-servers: ${KAFKA_BOOTSTRAP_SERVERS}
    topics:
      definition-updated: metadata.definition.updated
      definition-published: metadata.definition.published
```

---

## 5. Error Handling

| Scenario | HTTP Status | Error Code |
|----------|-------------|-----------|
| ServiceDefinition not found | 404 | METADATA_SERVICE_NOT_FOUND |
| Duplicate service code | 409 | METADATA_CODE_CONFLICT |
| Publish with no fields | 422 | METADATA_PUBLISH_NO_FIELDS |
| Field key already exists | 409 | METADATA_FIELD_KEY_CONFLICT |
| Rollback version not found | 404 | METADATA_VERSION_NOT_FOUND |

All errors follow RFC 7807 `application/problem+json` format.

---

## 6. Kafka Event Schemas

```json
// metadata.definition.updated
{
  "eventId": "uuid",
  "eventType": "ServiceDefinitionUpdatedEvent",
  "serviceDefinitionId": "uuid",
  "serviceCode": "string",
  "version": 3,
  "updatedBy": "userId",
  "updatedAt": "ISO-8601"
}
```
