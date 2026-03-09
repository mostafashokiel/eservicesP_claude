# HLD-Workflow-v1: Workflow Engine & SLA Management

> **Document Type:** High-Level Design
> **Domain:** Workflow Engine
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **SAD Reference:** Solution Architecture Document v1.0 — Section 5
> **BRD References:** WF-001 through WF-009
> **Related LLDs:** [LLD-WorkflowEngine-v1.md](../lld/LLD-WorkflowEngine-v1.md)
> **Jira Epic:** MESP-177

---

## 1. Context & Goals

### 1.1 Purpose
The Workflow Engine automates the processing steps for each submitted case. Workflow definitions are stored as metadata in the Metadata Service and are deployed as BPMN 2.0 processes to the embedded Camunda engine. When a case is submitted, a process instance is started. The engine routes User Tasks to officer role queues, triggers Service Tasks via Kafka, manages SLA timer boundary events, and supports parallel task branches.

### 1.2 Design Goals
- Workflow definitions are metadata-driven (no hardcoded BPMN per service)
- Camunda embedded in the workflow-engine Spring Boot service — no separate Camunda server
- Service Tasks execute via Kafka event dispatch (fire-and-forget + callback pattern)
- SLA breaches automatically escalate via timer boundary events
- Process variables are the shared state between BPMN steps

### 1.3 Non-Goals
- UI for creating BPMN diagrams (Admin Studio provides a higher-level abstraction)
- Long-running human approvals outside the platform (no external task integration in Phase 1)

---

## 2. Architecture Overview

### 2.1 Component Diagram

```mermaid
graph TB
    subgraph "Workflow Domain"
        WF[Workflow Engine<br/>Camunda Embedded] --> PGW[(schema_workflow<br/>Camunda tables)]
        WF --> KF[Kafka: workflow.task.events]
        WF --> MS[Metadata Service<br/>WorkflowDefinition]
    end

    subgraph "Triggers"
        KF2[Kafka: case.application.submitted] --> WF
        KF3[Kafka: payment.transaction.completed] --> WF
    end

    subgraph "Task Consumers"
        OFF[Officer Dashboard] --> WF
        NS[Notification Service] --> KF
        AUD[Audit Service] --> KF
    end
```

### 2.2 BPMN Process Pattern

```mermaid
graph LR
    START([Start]) --> UT1[User Task:<br/>Initial Review]
    UT1 --> GW1{Gateway}
    GW1 -->|Info needed| UT2[User Task:<br/>Info Request]
    GW1 -->|Fee required| ST1[Service Task:<br/>Initiate Payment]
    GW1 -->|Ready| UT3[User Task:<br/>Final Decision]
    UT2 --> UT1
    ST1 --> UT3
    UT3 --> GW2{Gateway}
    GW2 -->|Approved| ST2[Service Task:<br/>Issue Certificate]
    GW2 -->|Rejected| ST3[Service Task:<br/>Send Rejection]
    ST2 & ST3 --> END([End])
    UT1 -.->|SLA Timer| ESC[User Task:<br/>Escalation]
    ESC --> UT1
```

---

## 3. Component Interactions

### 3.1 Primary Flow — Process Instance Start

```mermaid
sequenceDiagram
    participant KF as Kafka
    participant WF as Workflow Engine
    participant MS as Metadata Service
    participant CAM as Camunda Engine
    participant PG as PostgreSQL

    KF->>WF: case.application.submitted {caseId, serviceId}
    WF->>MS: GET /metadata/services/{serviceId}/workflow-definition
    MS-->>WF: WorkflowDefinition {bpmnProcessId, variables}
    WF->>CAM: Start process instance {bpmnProcessId, variables: {caseId}}
    CAM->>PG: Persist process instance + first User Task
    WF->>KF: Publish workflow.task.created {caseId, taskId, assignedRole}
```

### 3.2 Service Task Execution via Kafka

```mermaid
sequenceDiagram
    participant CAM as Camunda Engine
    participant WF as Workflow Engine
    participant KF as Kafka
    participant SVC as Target Service

    CAM->>WF: ServiceTask delegate invoked
    WF->>KF: Publish workflow.service_task.execute {taskId, taskType, variables}
    KF->>SVC: Consume and execute
    SVC->>KF: Publish workflow.service_task.completed {taskId, result}
    KF->>WF: Consume completion
    WF->>CAM: Complete external task {taskId, variables}
    CAM->>CAM: Advance process instance
```

### 3.3 SLA Timer Boundary Event

```mermaid
sequenceDiagram
    participant CAM as Camunda Engine
    participant WF as Workflow Engine
    participant KF as Kafka

    CAM->>CAM: ISO-8601 timer expires on User Task
    CAM->>WF: Timer boundary event fired
    WF->>KF: Publish case.application.status_changed {status: ESCALATED}
    WF->>CAM: Create escalation User Task → assign to SUPERVISOR role
```

---

## 4. Data Overview

### 4.1 Core Data Entities

| Entity | Purpose |
|--------|---------|
| Camunda ACT_RU_EXECUTION | Active process instances (Camunda managed) |
| Camunda ACT_RU_TASK | Active user tasks (Camunda managed) |
| Camunda ACT_HI_PROCINST | Historic process instances |
| WorkflowInstanceMetadata | Cross-reference: caseId → processInstanceId |

### 4.2 Kafka Events Published

| Topic | Event | Trigger |
|-------|-------|---------|
| `workflow.task.created` | `WorkflowTaskCreatedEvent` | New User Task in Camunda |
| `workflow.task.completed` | `WorkflowTaskCompletedEvent` | User Task completed |
| `workflow.service_task.execute` | `ServiceTaskExecuteEvent` | Service Task delegate fires |
| `workflow.process.completed` | `WorkflowProcessCompletedEvent` | Process instance ends |

### 4.3 Kafka Events Consumed

| Topic | Event | Action |
|-------|-------|--------|
| `case.application.submitted` | `CaseSubmittedEvent` | Start process instance |
| `payment.transaction.completed` | `PaymentCompletedEvent` | Signal payment complete to waiting process |
| `workflow.service_task.completed` | `ServiceTaskCompletedEvent` | Complete Camunda external task |

---

## 5. API Surface

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/api/v1/workflow/tasks` | List my tasks | OFFICER |
| `POST` | `/api/v1/workflow/tasks/{id}/complete` | Complete a user task | OFFICER |
| `GET` | `/api/v1/workflow/instances/{caseId}` | Get process state for a case | OFFICER, ADMIN |
| `GET` | `/api/v1/workflow/monitoring` | Dashboard metrics | ADMIN |

---

## 6. NFR Mapping

| NFR | Target | How Achieved |
|-----|--------|-------------|
| Task Assignment Latency | < 2s after case submitted | Kafka async start; Camunda persistence |
| SLA Timer Accuracy | ± 10 seconds | Camunda job executor with 10s poll interval |
| Process History Retention | 90 days hot, 7 years cold | Camunda history cleanup + archive export |
| Availability | 99.9% | Patroni HA for Camunda DB; pod restart policy |

---

## 7. Dependencies

### 7.1 Upstream
| Service | Interface | Data |
|---------|-----------|------|
| Metadata Service | REST | WorkflowDefinition per serviceId |
| Case Service | Kafka | case.application.submitted events |
| Payment Service | Kafka | payment.transaction.completed events |

### 7.2 Downstream
| Service | Interface | Data |
|---------|-----------|------|
| Officer Dashboard | REST | Active task list, task completion |
| Notification Service | Kafka | workflow.task.created events |
| Audit Service | Kafka | All workflow events |

---

## 8. Security Considerations

- **Authentication:** JWT validated by Gateway; officers only see tasks matching their roles
- **Task Claim:** Optimistic locking prevents two officers from completing the same task
- **Process Variables:** May contain PII (caseId, applicantId) — Camunda history masked in logs

---

## 9. Open Questions

| # | Question | Owner | Due Date | Status |
|---|----------|-------|----------|--------|
| 1 | Camunda 7 (embedded) vs Camunda 8 (Zeebe)? | Architect | Sprint 1 | Open — ADR-003 |
| 2 | Maximum parallel branches per process? | Tech Lead | Sprint 5 | Open |

---

## 10. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-07 | Solution Architect | Initial draft |
