# LLD-WorkflowEngine-v1: Workflow Engine

> **Document Type:** Low-Level Design
> **Service:** workflow-engine
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-Workflow-v1.md](../hld/HLD-Workflow-v1.md)
> **Jira Epic:** MESP-177

---

## 1. Class Diagram

```mermaid
classDiagram
    class WorkflowInstanceMetadata {
        +UUID id
        +UUID caseId
        +String processInstanceId
        +String bpmnProcessId
        +WorkflowStatus status
        +Instant startedAt
        +Instant completedAt
    }

    class CaseSubmittedEventHandler {
        +handle(CaseSubmittedEvent event)
        -fetchWorkflowDefinition(UUID serviceId)
        -startProcessInstance(String bpmnId, Map variables)
    }

    class UserTaskClaimDelegate {
        +execute(DelegateExecution execution)
        -resolveAssigneeRole(String taskType)
        -publishTaskCreatedEvent(Task task)
    }

    class ServiceTaskKafkaDelegate {
        +execute(DelegateExecution execution)
        -buildServiceTaskEvent(DelegateExecution)
        -publishToKafka(ServiceTaskExecuteEvent)
    }

    class ServiceTaskCompletionHandler {
        +handle(ServiceTaskCompletedEvent event)
        -completeExternalTask(String taskId, Map variables)
    }

    class SlaTimerBoundaryHandler {
        +notify(DelegateTask task)
        -createEscalationTask(UUID caseId, String supervisorRole)
        -publishEscalationEvent(UUID caseId)
    }

    CaseSubmittedEventHandler --> WorkflowInstanceMetadata
    UserTaskClaimDelegate --> WorkflowInstanceMetadata
    ServiceTaskKafkaDelegate --> WorkflowInstanceMetadata
```

---

## 2. Database Schema: `schema_workflow`

```sql
-- Custom cross-reference table (Camunda manages its own tables)
CREATE TABLE workflow_instance_metadata (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id             UUID NOT NULL UNIQUE,
    process_instance_id VARCHAR(64) NOT NULL,
    bpmn_process_id     VARCHAR(100) NOT NULL,
    status              VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    started_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_wf_case ON workflow_instance_metadata(case_id);
CREATE INDEX idx_wf_process ON workflow_instance_metadata(process_instance_id);

-- Camunda 7 tables created automatically by Camunda migration scripts
-- Prefix: ACT_RE_* (repository), ACT_RU_* (runtime), ACT_HI_* (history)
```

---

## 3. BPMN Process Variables Convention

| Variable Name | Type | Description |
|--------------|------|-------------|
| `caseId` | String (UUID) | The platform case ID |
| `serviceId` | String (UUID) | The service definition ID |
| `applicantId` | String (UUID) | Submitting citizen's ID |
| `assignedOfficerId` | String (UUID) | Currently assigned officer |
| `paymentRequired` | Boolean | Fee required flag |
| `paymentTransactionId` | String (UUID) | Set after payment initiation |
| `decisionOutcome` | String | APPROVED / REJECTED |
| `rejectionReason` | String | Free-text rejection reason |

---

## 4. Kafka Event Schemas

```json
// workflow.task.created
{
  "eventId": "uuid",
  "eventType": "WorkflowTaskCreatedEvent",
  "caseId": "uuid",
  "processInstanceId": "string",
  "taskId": "string",
  "taskName": "string",
  "assignedRole": "OFFICER",
  "slaDeadlineIso": "ISO-8601",
  "occurredAt": "ISO-8601"
}

// workflow.service_task.execute
{
  "eventId": "uuid",
  "eventType": "ServiceTaskExecuteEvent",
  "taskId": "string",
  "taskType": "INITIATE_PAYMENT | ISSUE_CERTIFICATE | SEND_REJECTION",
  "variables": { "caseId": "uuid", "amount": 150.00 },
  "occurredAt": "ISO-8601"
}
```

---

## 5. API Endpoints

| Method | Path | Response | Auth |
|--------|------|----------|------|
| `GET` | `/api/v1/workflow/tasks` | `List<WorkflowTaskResponse>` | OFFICER |
| `POST` | `/api/v1/workflow/tasks/{taskId}/complete` | `204` | OFFICER |
| `GET` | `/api/v1/workflow/tasks/{taskId}` | `WorkflowTaskResponse` | OFFICER |
| `GET` | `/api/v1/workflow/instances/{caseId}` | `WorkflowInstanceResponse` | OFFICER, ADMIN |
| `GET` | `/api/v1/workflow/monitoring` | `WorkflowMonitoringResponse` | ADMIN |

---

## 6. Configuration Properties

```yaml
workflow-engine:
  camunda:
    job-executor-activate: true
    history-level: full
    history-cleanup-enabled: true
    history-removal-time-days: 90
  kafka:
    bootstrap-servers: ${KAFKA_BOOTSTRAP_SERVERS}
    consumer:
      group-id: workflow-engine-consumer
    topics:
      case-submitted: case.application.submitted
      payment-completed: payment.transaction.completed
      service-task-completed: workflow.service_task.completed
    producer:
      topics:
        task-created: workflow.task.created
        service-task-execute: workflow.service_task.execute
  metadata-service:
    base-url: ${METADATA_SERVICE_URL}
```
