CREATE SCHEMA IF NOT EXISTS schema_workflow;

CREATE TABLE schema_workflow.workflow_definition (
    id UUID PRIMARY KEY,
    service_definition_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    bpmn_xml TEXT NOT NULL,
    version_tag VARCHAR(50),
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    deployment_id VARCHAR(255),
    process_definition_key VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE schema_workflow.workflow_instance (
    id UUID PRIMARY KEY,
    workflow_definition_id UUID NOT NULL REFERENCES schema_workflow.workflow_definition(id),
    case_id UUID NOT NULL,
    process_instance_id VARCHAR(255),
    service_definition_id UUID NOT NULL,
    applicant_id UUID NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    variables JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE schema_workflow.user_task (
    id UUID PRIMARY KEY,
    task_id VARCHAR(255) NOT NULL,
    process_instance_id VARCHAR(255) NOT NULL,
    workflow_instance_id UUID REFERENCES schema_workflow.workflow_instance(id),
    task_name VARCHAR(255),
    task_definition_key VARCHAR(255),
    candidate_group VARCHAR(255),
    assignee VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'CREATED',
    due_date TIMESTAMP,
    claimed_at TIMESTAMP,
    completed_at TIMESTAMP,
    variables JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE schema_workflow.outbox_event (
    id UUID PRIMARY KEY,
    aggregate_type VARCHAR(100) NOT NULL,
    aggregate_id VARCHAR(100) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    topic VARCHAR(255) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    published BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMP
);

-- Indexes
CREATE INDEX idx_wf_def_service ON schema_workflow.workflow_definition(service_definition_id);
CREATE INDEX idx_wf_def_status ON schema_workflow.workflow_definition(status);
CREATE INDEX idx_wf_inst_case ON schema_workflow.workflow_instance(case_id);
CREATE INDEX idx_wf_inst_process ON schema_workflow.workflow_instance(process_instance_id);
CREATE INDEX idx_wf_inst_status ON schema_workflow.workflow_instance(status);
CREATE INDEX idx_task_id ON schema_workflow.user_task(task_id);
CREATE INDEX idx_task_candidate ON schema_workflow.user_task(candidate_group);
CREATE INDEX idx_task_assignee ON schema_workflow.user_task(assignee);
CREATE INDEX idx_task_status ON schema_workflow.user_task(status);
CREATE INDEX idx_outbox_unpublished ON schema_workflow.outbox_event(published) WHERE published = FALSE;
