# LLD-CaseService-v1: Case Service

> **Document Type:** Low-Level Design
> **Service:** case-service
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-CaseManagement-v1.md](../hld/HLD-CaseManagement-v1.md)
> **Jira Epic:** MESP-176

---

## 1. Class Diagram

```mermaid
classDiagram
    class Case {
        +UUID id
        +String referenceNumber
        +UUID serviceId
        +UUID applicantId
        +CaseStatus status
        +Integer version
        +Instant submittedAt
        +Instant updatedAt
        +submit(formData)
        +transitionTo(CaseStatus, String reason, String officerId)
        +requestAdditionalInfo(String message, String officerId)
        +close()
    }

    class CaseFormData {
        +UUID id
        +UUID caseId
        +String fieldKey
        +String fieldValue
        +Instant submittedAt
    }

    class CaseDocument {
        +UUID id
        +UUID caseId
        +UUID documentDefinitionId
        +UUID fileId
        +DocumentStatus status
        +OcrStatus ocrStatus
        +Instant uploadedAt
    }

    class CaseNote {
        +UUID id
        +UUID caseId
        +UUID authorId
        +String content
        +Instant createdAt
    }

    class CaseStatusHistory {
        +UUID id
        +UUID caseId
        +CaseStatus fromStatus
        +CaseStatus toStatus
        +String reason
        +UUID changedBy
        +Instant changedAt
    }

    class CaseSummary {
        +UUID caseId
        +String referenceNumber
        +UUID applicantId
        +String applicantName
        +String serviceCode
        +CaseStatus status
        +UUID assignedOfficerId
        +Instant slaDeadline
        +Boolean slaBreach
        +Instant updatedAt
    }

    Case "1" *-- "0..*" CaseFormData
    Case "1" *-- "0..*" CaseDocument
    Case "1" *-- "0..*" CaseNote
    Case "1" *-- "1..*" CaseStatusHistory
    Case "1" -- "1" CaseSummary
```

---

## 2. Database Schema: `schema_case`

```sql
CREATE TABLE case_record (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_number    VARCHAR(20) NOT NULL UNIQUE,
    service_id          UUID NOT NULL,
    applicant_id        UUID NOT NULL,
    status              VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    assigned_officer_id UUID,
    sla_deadline        TIMESTAMPTZ,
    version             INTEGER NOT NULL DEFAULT 1,
    submitted_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by          VARCHAR(100) NOT NULL
);

CREATE TABLE case_form_data (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id     UUID NOT NULL REFERENCES case_record(id),
    field_key   VARCHAR(100) NOT NULL,
    field_value TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE case_document (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id                 UUID NOT NULL REFERENCES case_record(id),
    document_definition_id  UUID NOT NULL,
    file_id                 UUID NOT NULL,
    status                  VARCHAR(50) NOT NULL DEFAULT 'UPLOADED',
    ocr_status              VARCHAR(50) DEFAULT 'NOT_REQUIRED',
    uploaded_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE case_note (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id     UUID NOT NULL REFERENCES case_record(id),
    author_id   UUID NOT NULL,
    content     TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE case_status_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id         UUID NOT NULL REFERENCES case_record(id),
    from_status     VARCHAR(50),
    to_status       VARCHAR(50) NOT NULL,
    reason          TEXT,
    changed_by      UUID,
    changed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Read model (CQRS)
CREATE TABLE case_summary (
    case_id             UUID PRIMARY KEY,
    reference_number    VARCHAR(20) NOT NULL,
    applicant_id        UUID NOT NULL,
    applicant_name      VARCHAR(255),
    service_code        VARCHAR(100) NOT NULL,
    service_name_en     VARCHAR(255),
    status              VARCHAR(50) NOT NULL,
    assigned_officer_id UUID,
    sla_deadline        TIMESTAMPTZ,
    sla_breach          BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at          TIMESTAMPTZ NOT NULL
);

-- Indexes
CREATE INDEX idx_case_applicant ON case_record(applicant_id);
CREATE INDEX idx_case_status ON case_record(status);
CREATE INDEX idx_case_service ON case_record(service_id);
CREATE INDEX idx_case_summary_status ON case_summary(status);
CREATE INDEX idx_case_summary_officer ON case_summary(assigned_officer_id);
CREATE INDEX idx_case_summary_sla ON case_summary(sla_deadline) WHERE sla_breach = FALSE;
```

---

## 3. API Endpoints

| Method | Path | Request | Response | Auth |
|--------|------|---------|----------|------|
| `POST` | `/api/v1/cases` | `CaseSubmissionRequest` | `CaseCreatedResponse` | CITIZEN |
| `GET` | `/api/v1/cases/{id}` | — | `CaseDetailResponse` | CITIZEN(own), OFFICER |
| `PUT` | `/api/v1/cases/{id}/transitions` | `CaseTransitionRequest` | `CaseDetailResponse` | OFFICER |
| `POST` | `/api/v1/cases/{id}/info-request` | `InfoRequestBody` | 201 | OFFICER |
| `POST` | `/api/v1/cases/{id}/notes` | `CaseNoteRequest` | `CaseNoteResponse` | OFFICER |
| `GET` | `/api/v1/cases` | `?status&serviceCode&page&size` | `Page<CaseSummary>` | OFFICER |
| `POST` | `/api/v1/cases/bulk-action` | `BulkActionRequest` | `BulkActionResponse` | OFFICER |
| `GET` | `/api/v1/cases/search` | `?q&status&dateFrom&dateTo` | `Page<CaseSummary>` | OFFICER |
| `GET` | `/api/v1/citizen/cases` | `?page&size` | `Page<CitizenCaseSummary>` | CITIZEN |

---

## 4. State Machine Transitions

| From | Allowed Targets | Required Role |
|------|----------------|---------------|
| SUBMITTED | IN_REVIEW | OFFICER |
| IN_REVIEW | ADDITIONAL_INFO_REQUESTED, PAYMENT_PENDING, APPROVED, REJECTED, ESCALATED | OFFICER |
| ADDITIONAL_INFO_REQUESTED | IN_REVIEW | CITIZEN |
| PAYMENT_PENDING | IN_REVIEW (via Kafka event) | System |
| ESCALATED | IN_REVIEW | SUPERVISOR |
| APPROVED | CLOSED | System |
| REJECTED | CLOSED | System |

---

## 5. Kafka Event Schemas

```json
// case.application.status_changed
{
  "eventId": "uuid",
  "eventType": "CaseStatusChangedEvent",
  "caseId": "uuid",
  "referenceNumber": "string",
  "serviceId": "uuid",
  "applicantId": "uuid",
  "fromStatus": "IN_REVIEW",
  "toStatus": "APPROVED",
  "changedBy": "officerId",
  "reason": "string",
  "occurredAt": "ISO-8601"
}
```

---

## 6. Reference Number Generation

Format: `{SERVICE_CODE}-{YEAR}{MONTH}-{6-digit-sequence}`
Example: `VISA-202603-000042`

Sequence is per-service per-month, stored in `case_sequence` table with advisory locking.

---

## 7. Error Handling

| Scenario | HTTP | Code |
|----------|------|------|
| Case not found | 404 | CASE_NOT_FOUND |
| Invalid state transition | 409 | CASE_INVALID_TRANSITION |
| Validation failure on submit | 400 | CASE_VALIDATION_ERROR (with field-level errors) |
| Citizen accessing another's case | 403 | CASE_ACCESS_DENIED |
| Optimistic lock conflict | 409 | CASE_CONCURRENT_MODIFICATION |
