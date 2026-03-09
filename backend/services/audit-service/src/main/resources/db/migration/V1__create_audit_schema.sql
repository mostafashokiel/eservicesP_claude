CREATE SCHEMA IF NOT EXISTS schema_audit;

CREATE TABLE schema_audit.audit_entry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id VARCHAR(100) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    domain VARCHAR(50) NOT NULL,
    resource_id VARCHAR(100),
    resource_type VARCHAR(100),
    actor_id VARCHAR(100),
    actor_role VARCHAR(50),
    action_type VARCHAR(50) NOT NULL,
    before_snapshot TEXT,
    after_snapshot TEXT,
    previous_hash VARCHAR(64) NOT NULL,
    entry_hash VARCHAR(64) NOT NULL,
    occurred_at TIMESTAMP NOT NULL,
    indexed_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_domain ON schema_audit.audit_entry(domain);
CREATE INDEX idx_audit_resource_id ON schema_audit.audit_entry(resource_id);
CREATE INDEX idx_audit_actor_id ON schema_audit.audit_entry(actor_id);
CREATE INDEX idx_audit_occurred_at ON schema_audit.audit_entry(occurred_at);
CREATE INDEX idx_audit_action_type ON schema_audit.audit_entry(action_type);
