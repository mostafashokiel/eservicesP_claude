SET search_path TO schema_metadata;

CREATE TABLE validation_rule (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    field_definition_id   UUID NOT NULL REFERENCES field_definition(id) ON DELETE CASCADE,
    rule_type             VARCHAR(50) NOT NULL,
    rule_value            VARCHAR(500),
    error_message_en      VARCHAR(500) NOT NULL,
    error_message_ar      VARCHAR(500) NOT NULL,
    active                BOOLEAN NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version               BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE condition_rule (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    field_definition_id   UUID NOT NULL REFERENCES field_definition(id) ON DELETE CASCADE,
    source_field_key      VARCHAR(100) NOT NULL,
    operator              VARCHAR(50) NOT NULL,
    expected_value        VARCHAR(500),
    action                VARCHAR(50) NOT NULL,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version               BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_vr_field ON validation_rule(field_definition_id);
CREATE INDEX idx_cr_field ON condition_rule(field_definition_id);
CREATE INDEX idx_cr_source ON condition_rule(source_field_key);
