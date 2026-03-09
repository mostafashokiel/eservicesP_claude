CREATE SCHEMA IF NOT EXISTS schema_payment;
SET search_path TO schema_payment;

-- Payment transactions (amounts in minor currency units: fils/cents)
CREATE TABLE payment_transaction (
    id                      UUID PRIMARY KEY,
    case_id                 UUID          NOT NULL,
    reference_number        VARCHAR(50)   NOT NULL UNIQUE,
    amount_fils             BIGINT        NOT NULL,
    currency                VARCHAR(3)    NOT NULL DEFAULT 'AED',
    status                  VARCHAR(30)   NOT NULL DEFAULT 'INITIATED',
    payment_method          VARCHAR(30),
    gateway_provider        VARCHAR(50)   NOT NULL DEFAULT 'NOQODI',
    gateway_transaction_id  VARCHAR(200),
    gateway_redirect_url    VARCHAR(1000),
    gateway_response        TEXT,
    payer_name              VARCHAR(200),
    payer_email             VARCHAR(200),
    payer_phone             VARCHAR(50),
    description             VARCHAR(500),
    initiated_at            TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    completed_at            TIMESTAMP WITH TIME ZONE,
    failed_at               TIMESTAMP WITH TIME ZONE,
    refunded_at             TIMESTAMP WITH TIME ZONE,
    callback_received_at    TIMESTAMP WITH TIME ZONE,
    reconciled              BOOLEAN       NOT NULL DEFAULT FALSE,
    reconciled_at           TIMESTAMP WITH TIME ZONE,
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version                 BIGINT        NOT NULL DEFAULT 0
);

CREATE INDEX idx_payment_case ON payment_transaction(case_id);
CREATE INDEX idx_payment_status ON payment_transaction(status);
CREATE INDEX idx_payment_gateway_txn ON payment_transaction(gateway_transaction_id);
CREATE INDEX idx_payment_reconciled ON payment_transaction(reconciled) WHERE reconciled = FALSE;

-- Outbox for payment events
CREATE TABLE outbox_event (
    id              UUID PRIMARY KEY,
    aggregate_type  VARCHAR(100)  NOT NULL,
    aggregate_id    VARCHAR(100)  NOT NULL,
    event_type      VARCHAR(100)  NOT NULL,
    topic           VARCHAR(200)  NOT NULL,
    payload         JSONB         NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    published       BOOLEAN       NOT NULL DEFAULT FALSE,
    published_at    TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_outbox_unpublished ON outbox_event(published) WHERE published = FALSE;
