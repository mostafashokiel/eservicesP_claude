SET search_path TO schema_metadata;

-- MESP-209: Service version snapshots for versioning/rollback
CREATE TABLE service_version_snapshot (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_definition_id UUID NOT NULL REFERENCES service_definition(id) ON DELETE CASCADE,
    version_number        INT NOT NULL,
    snapshot_json         JSONB NOT NULL,
    change_summary        TEXT,
    created_by            VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(service_definition_id, version_number)
);

CREATE INDEX idx_svs_service ON service_version_snapshot(service_definition_id);

-- MESP-203: Workflow definitions
CREATE TABLE workflow_definition (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_definition_id UUID NOT NULL REFERENCES service_definition(id) ON DELETE CASCADE,
    workflow_code         VARCHAR(100) NOT NULL,
    name_en               VARCHAR(200) NOT NULL,
    name_ar               VARCHAR(200) NOT NULL,
    description_en        TEXT,
    description_ar        TEXT,
    bpmn_xml              TEXT,
    status                VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version               BIGINT NOT NULL DEFAULT 0,
    UNIQUE(service_definition_id, workflow_code)
);

CREATE INDEX idx_wd_service ON workflow_definition(service_definition_id);

-- MESP-203: Notification templates
CREATE TABLE notification_template (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_definition_id UUID NOT NULL REFERENCES service_definition(id) ON DELETE CASCADE,
    template_code         VARCHAR(100) NOT NULL,
    name_en               VARCHAR(200) NOT NULL,
    name_ar               VARCHAR(200) NOT NULL,
    channel               VARCHAR(20) NOT NULL DEFAULT 'EMAIL',
    subject_en            VARCHAR(500),
    subject_ar            VARCHAR(500),
    body_en               TEXT NOT NULL,
    body_ar               TEXT NOT NULL,
    trigger_event         VARCHAR(100),
    active                BOOLEAN NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version               BIGINT NOT NULL DEFAULT 0,
    UNIQUE(service_definition_id, template_code)
);

CREATE INDEX idx_nt_service ON notification_template(service_definition_id);

-- MESP-219: Add-on/linked services
CREATE TABLE service_addon_link (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_service_id     UUID NOT NULL REFERENCES service_definition(id) ON DELETE CASCADE,
    addon_service_id      UUID NOT NULL REFERENCES service_definition(id) ON DELETE CASCADE,
    link_type             VARCHAR(20) NOT NULL DEFAULT 'ADDON',
    display_order         INT NOT NULL DEFAULT 0,
    mandatory             BOOLEAN NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(parent_service_id, addon_service_id)
);

CREATE INDEX idx_sal_parent ON service_addon_link(parent_service_id);
CREATE INDEX idx_sal_addon ON service_addon_link(addon_service_id);

-- MESP-222: Fee change approval requests
CREATE TABLE fee_change_request (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fee_definition_id     UUID NOT NULL REFERENCES fee_definition(id) ON DELETE CASCADE,
    service_definition_id UUID NOT NULL REFERENCES service_definition(id) ON DELETE CASCADE,
    requested_by          VARCHAR(100) NOT NULL DEFAULT 'admin',
    current_amount        NUMERIC(12,2) NOT NULL,
    proposed_amount       NUMERIC(12,2) NOT NULL,
    justification         TEXT,
    status                VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    reviewed_by           VARCHAR(100),
    review_comment        TEXT,
    reviewed_at           TIMESTAMPTZ,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version               BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_fcr_fee ON fee_change_request(fee_definition_id);
CREATE INDEX idx_fcr_service ON fee_change_request(service_definition_id);
CREATE INDEX idx_fcr_status ON fee_change_request(status);
