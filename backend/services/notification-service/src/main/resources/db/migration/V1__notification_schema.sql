CREATE SCHEMA IF NOT EXISTS schema_notification;
SET search_path TO schema_notification;

-- Notification templates (reusable EN/AR)
CREATE TABLE notification_template (
    id              UUID PRIMARY KEY,
    template_code   VARCHAR(100)  NOT NULL,
    channel         VARCHAR(20)   NOT NULL,  -- EMAIL, SMS, PUSH, IN_APP
    UNIQUE(template_code, channel),
    subject_en      VARCHAR(500),
    subject_ar      VARCHAR(500),
    body_en         TEXT          NOT NULL,
    body_ar         TEXT          NOT NULL,
    active          BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version         BIGINT        NOT NULL DEFAULT 0
);

-- Notifications
CREATE TABLE notification (
    id                  UUID PRIMARY KEY,
    template_id         UUID REFERENCES notification_template(id),
    channel             VARCHAR(20)   NOT NULL,
    status              VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
    recipient           VARCHAR(500)  NOT NULL,
    subject             VARCHAR(500),
    body                TEXT          NOT NULL,
    language            VARCHAR(5)    NOT NULL DEFAULT 'en',
    reference_type      VARCHAR(100),
    reference_id        VARCHAR(100),
    metadata            JSONB,
    max_retries         INT           NOT NULL DEFAULT 3,
    retry_count         INT           NOT NULL DEFAULT 0,
    next_retry_at       TIMESTAMP WITH TIME ZONE,
    sent_at             TIMESTAMP WITH TIME ZONE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version             BIGINT        NOT NULL DEFAULT 0
);

CREATE INDEX idx_notification_status ON notification(status);
CREATE INDEX idx_notification_channel ON notification(channel);
CREATE INDEX idx_notification_reference ON notification(reference_type, reference_id);
CREATE INDEX idx_notification_next_retry ON notification(next_retry_at) WHERE status = 'RETRYING';

-- Delivery logs (each send attempt)
CREATE TABLE delivery_log (
    id                  UUID PRIMARY KEY,
    notification_id     UUID NOT NULL REFERENCES notification(id),
    attempt_number      INT           NOT NULL,
    provider            VARCHAR(50)   NOT NULL,
    status              VARCHAR(20)   NOT NULL,
    provider_message_id VARCHAR(200),
    provider_response   TEXT,
    error_message       TEXT,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version             BIGINT        NOT NULL DEFAULT 0
);

CREATE INDEX idx_delivery_log_notification ON delivery_log(notification_id);

-- Seed default templates
INSERT INTO notification_template (id, template_code, channel, subject_en, subject_ar, body_en, body_ar) VALUES
    ('a1111111-1111-1111-1111-111111111111', 'CASE_SUBMITTED', 'EMAIL',
     'Application {{referenceNumber}} Submitted', 'تم تقديم الطلب {{referenceNumber}}',
     'Dear Applicant, your application {{referenceNumber}} has been submitted successfully and is under review.',
     'عزيزي مقدم الطلب، تم تقديم طلبك {{referenceNumber}} بنجاح وهو قيد المراجعة.'),
    ('a2222222-2222-2222-2222-222222222222', 'CASE_STATUS_CHANGED', 'EMAIL',
     'Application {{referenceNumber}} Status Update', 'تحديث حالة الطلب {{referenceNumber}}',
     'Dear Applicant, the status of your application {{referenceNumber}} has been changed from {{previousStatus}} to {{newStatus}}.',
     'عزيزي مقدم الطلب، تم تغيير حالة طلبك {{referenceNumber}} من {{previousStatus}} إلى {{newStatus}}.'),
    ('a3333333-3333-3333-3333-333333333333', 'CASE_SUBMITTED', 'SMS',
     NULL, NULL,
     'Your application {{referenceNumber}} has been submitted. Track it on the portal.',
     'تم تقديم طلبك {{referenceNumber}}. تتبعه عبر البوابة.'),
    ('a4444444-4444-4444-4444-444444444444', 'PAYMENT_COMPLETED', 'EMAIL',
     'Payment Received — {{referenceNumber}}', 'تم استلام الدفع — {{referenceNumber}}',
     'Dear Applicant, your payment of {{amount}} {{currency}} for application {{referenceNumber}} has been received.',
     'عزيزي مقدم الطلب، تم استلام دفعتك بمبلغ {{amount}} {{currency}} للطلب {{referenceNumber}}.');
