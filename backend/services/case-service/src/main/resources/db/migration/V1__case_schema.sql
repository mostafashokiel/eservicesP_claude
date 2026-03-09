-- Case Service Schema — Sprint 4
-- Creates the core case management tables

CREATE SCHEMA IF NOT EXISTS schema_case;

-- ─── Case (Aggregate Root) ──────────────────────────────────────
CREATE TABLE schema_case.case_application (
    id                      UUID PRIMARY KEY,
    reference_number        VARCHAR(50)  NOT NULL UNIQUE,
    service_definition_id   UUID         NOT NULL,
    service_name_en         VARCHAR(255) NOT NULL,
    service_name_ar         VARCHAR(255),
    applicant_id            UUID         NOT NULL,
    applicant_name          VARCHAR(255) NOT NULL,
    applicant_email         VARCHAR(255),
    applicant_phone         VARCHAR(50),
    status                  VARCHAR(30)  NOT NULL DEFAULT 'DRAFT',
    form_data               JSONB,
    submitted_at            TIMESTAMP WITH TIME ZONE,
    decided_at              TIMESTAMP WITH TIME ZONE,
    decision_reason         TEXT,
    priority                VARCHAR(20)  NOT NULL DEFAULT 'NORMAL',
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version                 BIGINT       NOT NULL DEFAULT 0
);

CREATE INDEX idx_case_status ON schema_case.case_application(status);
CREATE INDEX idx_case_applicant ON schema_case.case_application(applicant_id);
CREATE INDEX idx_case_service ON schema_case.case_application(service_definition_id);
CREATE INDEX idx_case_reference ON schema_case.case_application(reference_number);
CREATE INDEX idx_case_submitted_at ON schema_case.case_application(submitted_at);

-- ─── Case Status History (Audit Trail) ──────────────────────────
CREATE TABLE schema_case.case_status_history (
    id              UUID PRIMARY KEY,
    case_id         UUID         NOT NULL REFERENCES schema_case.case_application(id),
    from_status     VARCHAR(30),
    to_status       VARCHAR(30)  NOT NULL,
    changed_by      UUID,
    changed_by_name VARCHAR(255),
    reason          TEXT,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version         BIGINT       NOT NULL DEFAULT 0
);

CREATE INDEX idx_status_history_case ON schema_case.case_status_history(case_id);

-- ─── Case Document ──────────────────────────────────────────────
CREATE TABLE schema_case.case_document (
    id              UUID PRIMARY KEY,
    case_id         UUID         NOT NULL REFERENCES schema_case.case_application(id),
    document_name   VARCHAR(255) NOT NULL,
    document_type   VARCHAR(100),
    file_reference  VARCHAR(500),
    file_size       BIGINT,
    mime_type       VARCHAR(100),
    uploaded_by     UUID,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version         BIGINT       NOT NULL DEFAULT 0
);

CREATE INDEX idx_document_case ON schema_case.case_document(case_id);

-- ─── Case Note ──────────────────────────────────────────────────
CREATE TABLE schema_case.case_note (
    id              UUID PRIMARY KEY,
    case_id         UUID         NOT NULL REFERENCES schema_case.case_application(id),
    content         TEXT         NOT NULL,
    visibility      VARCHAR(20)  NOT NULL DEFAULT 'INTERNAL',
    author_id       UUID,
    author_name     VARCHAR(255),
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version         BIGINT       NOT NULL DEFAULT 0
);

CREATE INDEX idx_note_case ON schema_case.case_note(case_id);

-- ─── Case Assignment ────────────────────────────────────────────
CREATE TABLE schema_case.case_assignment (
    id              UUID PRIMARY KEY,
    case_id         UUID         NOT NULL REFERENCES schema_case.case_application(id),
    officer_id      UUID         NOT NULL,
    officer_name    VARCHAR(255) NOT NULL,
    assigned_at     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    unassigned_at   TIMESTAMP WITH TIME ZONE,
    active          BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version         BIGINT       NOT NULL DEFAULT 0
);

CREATE INDEX idx_assignment_case ON schema_case.case_assignment(case_id);
CREATE INDEX idx_assignment_officer ON schema_case.case_assignment(officer_id);
CREATE INDEX idx_assignment_active ON schema_case.case_assignment(active);

-- ─── Outbox table for case-service ──────────────────────────────
CREATE TABLE schema_case.outbox_event (
    id              UUID PRIMARY KEY,
    aggregate_type  VARCHAR(100) NOT NULL,
    aggregate_id    VARCHAR(100) NOT NULL,
    event_type      VARCHAR(200) NOT NULL,
    topic           VARCHAR(200) NOT NULL,
    payload         JSONB        NOT NULL,
    published       BOOLEAN      NOT NULL DEFAULT FALSE,
    published_at    TIMESTAMP WITH TIME ZONE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_outbox_unpublished ON schema_case.outbox_event(published) WHERE published = FALSE;
