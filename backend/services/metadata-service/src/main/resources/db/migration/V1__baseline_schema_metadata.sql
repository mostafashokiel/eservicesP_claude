CREATE SCHEMA IF NOT EXISTS schema_metadata;

SET search_path TO schema_metadata;

CREATE TABLE service_definition (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_code      VARCHAR(50) NOT NULL UNIQUE,
    name_en           VARCHAR(200) NOT NULL,
    name_ar           VARCHAR(200) NOT NULL,
    description_en    TEXT,
    description_ar    TEXT,
    category          VARCHAR(100),
    version_number    INT NOT NULL DEFAULT 1,
    status            VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version           BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE field_definition (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_definition_id   UUID NOT NULL REFERENCES service_definition(id) ON DELETE CASCADE,
    field_key               VARCHAR(100) NOT NULL,
    label_en                VARCHAR(200) NOT NULL,
    label_ar                VARCHAR(200) NOT NULL,
    field_type              VARCHAR(50) NOT NULL,
    required                BOOLEAN NOT NULL DEFAULT FALSE,
    display_order           INT NOT NULL DEFAULT 0,
    placeholder_en          VARCHAR(200),
    placeholder_ar          VARCHAR(200),
    validation_regex        VARCHAR(500),
    min_length              INT,
    max_length              INT,
    options_json            JSONB,
    condition_json          JSONB,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version                 BIGINT NOT NULL DEFAULT 0,
    UNIQUE(service_definition_id, field_key)
);

CREATE TABLE document_definition (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_definition_id   UUID NOT NULL REFERENCES service_definition(id) ON DELETE CASCADE,
    document_code           VARCHAR(50) NOT NULL,
    name_en                 VARCHAR(200) NOT NULL,
    name_ar                 VARCHAR(200) NOT NULL,
    required                BOOLEAN NOT NULL DEFAULT TRUE,
    allowed_mime_types      VARCHAR(500) DEFAULT 'application/pdf,image/jpeg,image/png',
    max_size_bytes          BIGINT DEFAULT 10485760,
    ocr_enabled             BOOLEAN DEFAULT FALSE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version                 BIGINT NOT NULL DEFAULT 0,
    UNIQUE(service_definition_id, document_code)
);

CREATE TABLE fee_definition (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_definition_id   UUID NOT NULL REFERENCES service_definition(id) ON DELETE CASCADE,
    fee_code                VARCHAR(50) NOT NULL,
    name_en                 VARCHAR(200) NOT NULL,
    name_ar                 VARCHAR(200) NOT NULL,
    amount                  NUMERIC(12,2) NOT NULL,
    currency                VARCHAR(3) NOT NULL DEFAULT 'AED',
    mandatory               BOOLEAN NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version                 BIGINT NOT NULL DEFAULT 0,
    UNIQUE(service_definition_id, fee_code)
);

CREATE TABLE outbox_event (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_type  VARCHAR(100) NOT NULL,
    aggregate_id    VARCHAR(100) NOT NULL,
    event_type      VARCHAR(100) NOT NULL,
    topic           VARCHAR(200) NOT NULL,
    payload         JSONB NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published       BOOLEAN NOT NULL DEFAULT FALSE,
    published_at    TIMESTAMPTZ
);

CREATE INDEX idx_sd_status ON service_definition(status);
CREATE INDEX idx_sd_category ON service_definition(category);
CREATE INDEX idx_fd_service ON field_definition(service_definition_id);
CREATE INDEX idx_dd_service ON document_definition(service_definition_id);
CREATE INDEX idx_fee_service ON fee_definition(service_definition_id);
CREATE INDEX idx_outbox_unpublished ON outbox_event(published) WHERE published = false;
