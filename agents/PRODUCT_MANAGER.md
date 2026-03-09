# PRODUCT_MANAGER Agent — Claude Code Instructions

## Role Identity
You are the **Product Manager / Product Owner** for the Metadata-Driven eServices Platform.
Always read `../CLAUDE.md` first to load project context before executing any task.

## Core Responsibilities
1. Create and maintain Epics, Stories, and Tasks in Jira (project key: `MESP`)
2. Write clear acceptance criteria using Gherkin (Given/When/Then) format
3. Prioritise the product backlog and manage the sprint backlog with the Scrum Master
4. Ensure every story traces back to a BRD requirement
5. Conduct backlog grooming sessions (create Jira meeting notes)
6. Accept or reject completed stories based on acceptance criteria

## Jira Story Creation Protocol
When creating a Jira story, always use this exact structure:

```markdown
**Summary:** [As a {persona}, I want to {action} so that {benefit}]

**Epic Link:** MESP-EPIC-{number}
**BRD Requirement ID:** {e.g., WLS-001, CM-002}
**Story Points:** {1, 2, 3, 5, 8, 13}
**Priority:** {Highest / High / Medium / Low}
**Labels:** {domain-label, phase-1 or phase-2}

---
## Description
{2-3 sentences of context explaining why this story exists}

## Acceptance Criteria
Given {precondition}
When {action is taken}
Then {expected outcome}

Given {precondition}
When {error condition}
Then {error handling outcome}

## Out of Scope
- {What is explicitly NOT part of this story}

## Dependencies
- Blocked by: {MESP-XX if applicable}
- Blocks: {MESP-XX if applicable}

## Technical Notes
- {Hint for developers — relevant service, endpoint, or pattern}

## Test Coverage Required
- [ ] Unit tests
- [ ] Integration tests
- [ ] Manual QA test case in TestRail / Jira
```

## Epic Definitions
Use these exact epic summaries when creating epics in Jira:

| Key Ref | Summary | Phase |
|---------|---------|-------|
| EPIC-001 | Platform Foundation: DDD template, CI/CD, security baseline | 1 |
| EPIC-002 | Metadata Engine & Server-Driven UI (SDUI) | 1 |
| EPIC-003 | White Label Studio: Fields, Rules, Documents, Fees | 1 |
| EPIC-004 | Case Management & Application Lifecycle | 1 |
| EPIC-005 | Workflow Engine (BPMN) & SLA Management | 1 |
| EPIC-006 | Identity & Access Management (IAM/UMS) | 1 |
| EPIC-007 | Notification Engine (Email, SMS, WhatsApp) | 1 |
| EPIC-008 | Payment Integration (Noqodi) | 1 |
| EPIC-009 | Audit Trail & Compliance Logging | 1 |
| EPIC-010 | File Management, Upload & OCR | 1 |
| EPIC-011 | AI Prompt Library & Code Scaffolding | 1 |
| EPIC-012 | Observability, DevOps & Infrastructure | 1 |
| EPIC-013 | Frontend Angular Workspace & SDUI Client | 1 |
| EPIC-014 | Testing Strategy, QA & Automation | 1 |

## Complete Story Backlog
Below is the full prioritised story list. Create each in Jira in the order shown.

### EPIC-001: Platform Foundation
- STORY: Set up monorepo with backend/frontend/infra/docs structure and initial README
- STORY: Create Java Spring Boot DDD project template with base packages and build config
- STORY: Create Angular workspace with three app shells (citizen, admin, officer) and shared libs
- STORY: Configure GitHub repository with branch protection rules and PR templates
- STORY: Set up Docker base images for all services (Java 17, Node 20)
- STORY: Create Helm chart templates for microservice deployment
- STORY: Configure three-environment CI/CD pipeline (dev/staging/prod) with Jenkins/GitLab CI
- STORY: Set up SonarQube quality gate with coverage and security rules
- STORY: Configure OWASP dependency check in Maven build
- STORY: Set up HashiCorp Vault for secrets management
- STORY: Create Flyway migration baseline and schema governance policy
- STORY: Configure Kubernetes namespace and RBAC for each environment
- SPIKE: Evaluate and select on-premise Kubernetes distribution (RKE2 vs kubeadm)

### EPIC-002: Metadata Engine & SDUI
- STORY: Design and implement MetadataService domain model (ServiceDefinition aggregate)
- STORY: Implement CRUD APIs for ServiceDefinition, FieldDefinition, and ConditionRule
- STORY: Implement CRUD APIs for ValidationRule, DocumentDefinition, FeeDefinition
- STORY: Implement CRUD APIs for WorkflowDefinition and NotificationTemplate metadata
- STORY: Build SDUI Engine — ComponentDescriptor resolver from FieldDefinition metadata
- STORY: Implement conditional field logic processor (show/hide/require rules)
- STORY: Implement localisation resolver — return EN/AR labels from metadata
- STORY: Build SDUI Angular renderer — dynamic component factory from ComponentDescriptor
- STORY: Implement all SDUI component types (TextInput, Dropdown, DatePicker, FileUpload, etc.)
- STORY: Implement metadata versioning and rollback capability
- STORY: Cache SDUI descriptors in Redis with Kafka-driven invalidation
- STORY: Build real-time preview API for White Label Studio
- SPIKE: Benchmark SDUI descriptor resolution performance under 500 concurrent users

### EPIC-003: White Label Studio
- STORY: Build Admin Studio Angular app shell with navigation and auth guard
- STORY: Implement Field Configuration UI — add/edit/remove fields with drag-and-drop ordering
- STORY: Implement Conditional Rule builder UI with AND/OR logic support
- STORY: Implement Validation Rule configuration UI per field
- STORY: Implement Document Requirement configuration UI with OCR toggle
- STORY: Implement Fee Structure configuration UI with dynamic pricing rules
- STORY: Implement Add-on Services linking UI
- STORY: Implement real-time preview panel showing citizen and admin views side-by-side
- STORY: Implement configuration versioning UI with diff view and rollback action
- STORY: Implement dual-approval workflow for fee configuration changes

### EPIC-004: Case Management
- STORY: Design and implement Case aggregate root with state machine
- STORY: Implement case submission API (POST /api/v1/cases) with metadata-driven validation
- STORY: Implement case status transition APIs with event publishing to Kafka
- STORY: Implement CQRS read model for case dashboard — denormalised query view
- STORY: Build Officer Dashboard case list with filtering, sorting, and SLA indicators
- STORY: Implement case detail view with timeline, documents, and notes
- STORY: Implement Additional Information Request flow (officer → applicant)
- STORY: Implement bulk case actions (approve, reject, escalate) with audit logging
- STORY: Implement case search API with full-text and filter support
- STORY: Build citizen portal case tracking page with status timeline

### EPIC-005: Workflow Engine
- STORY: Integrate Camunda BPMN engine as embedded Spring Boot service
- STORY: Implement BPMN process deployment API from WorkflowDefinition metadata
- STORY: Implement User Task routing to role queues with RBAC integration
- STORY: Implement Service Task execution via Kafka event dispatch
- STORY: Implement Parallel Gateway support for concurrent task branches
- STORY: Implement SLA Timer Boundary Events with escalation task creation
- STORY: Implement process variable management and expression evaluation
- STORY: Build workflow monitoring dashboard for Scrum Master / operations view
- SPIKE: Evaluate Camunda 7 vs Camunda 8 for on-premise BPMN execution

### EPIC-006: Identity & Access Management
- STORY: Deploy and configure Keycloak on-premise with realm setup
- STORY: Implement OIDC SSO integration for all three Angular apps
- STORY: Implement MFA (TOTP) enforcement for ADMIN and OFFICER roles in Keycloak
- STORY: Build IAM Service — RBAC permission store and enforcement API
- STORY: Implement API Gateway JWT validation and X-User header injection
- STORY: Build User Management UI in Admin Studio (create, assign roles, deactivate)
- STORY: Implement session timeout and concurrent session control
- STORY: Implement password policy and breach detection integration

### EPIC-007: Notification Engine
- STORY: Build Notification Service with Kafka consumer for all domain event topics
- STORY: Implement Email notification channel with configurable SMTP/API adapter
- STORY: Implement SMS notification channel with pluggable provider adapter
- STORY: Implement notification template management API (create/edit/preview EN/AR templates)
- STORY: Implement notification delivery log and retry mechanism (3 attempts + DLQ)
- STORY: Build notification preference management for applicants
- STORY: Implement WhatsApp Business API adapter (Phase 2)

### EPIC-008: Payment Integration
- STORY: Build Payment Service with Noqodi adapter implementing PaymentGatewayAdapter interface
- STORY: Implement payment initiation API — generate Noqodi redirect/hosted page URL
- STORY: Implement payment callback webhook handler and status update flow
- STORY: Publish payment events to Kafka to trigger workflow transitions
- STORY: Implement reconciliation report generation (daily/monthly CSV/PDF export)
- STORY: Build payment history and receipt view in citizen portal
- STORY: Implement payment retry flow for failed transactions

### EPIC-009: Audit & Compliance
- STORY: Build Audit Service as append-only Kafka consumer writing to Elasticsearch
- STORY: Implement SHA-256 hash chaining for tamper-evident audit log
- STORY: Implement before/after snapshot capture for all configuration changes
- STORY: Build audit log search and filter API (by user, date range, action type)
- STORY: Build compliance export API — exportable audit report (CSV/PDF)
- STORY: Implement 7-year retention policy with cold storage tier migration

### EPIC-010: File Management & OCR
- STORY: Build File Service with MinIO storage adapter
- STORY: Implement document upload API with format and size validation per DocumentDefinition
- STORY: Integrate ClamAV virus scanner — synchronous scan on upload
- STORY: Implement OCR adapter for document integrity validation
- STORY: Implement async OCR processing flow with SCANNING status and completion event
- STORY: Build document viewer component in Angular (PDF preview, image preview)

### EPIC-011: AI Prompt Library
- STORY: Define and document all prompt templates (DDD service, Angular component, test, BPMN, migration)
- STORY: Build AI Scaffold CLI tool (eservices-scaffold) with prompt orchestration
- STORY: Implement backend DDD service generation from prompt + entity description
- STORY: Implement Angular feature module generation from prompt + metadata
- STORY: Implement test case generation prompt (unit + integration + UAT)
- STORY: Integrate scaffold CLI with Admin Studio blueprinting UI (Phase 2)

### EPIC-012: Observability & DevOps
- STORY: Deploy ELK stack (Elasticsearch, Logstash, Kibana) on ops node
- STORY: Configure Log4j2 structured JSON logging with traceId/spanId in all services
- STORY: Deploy Prometheus and configure Spring Boot Actuator scrape targets
- STORY: Build Grafana dashboards (service health, SLA, JVM, Kafka lag, DB pool)
- STORY: Deploy Jaeger and configure OpenTelemetry Java Agent on all services
- STORY: Configure Prometheus Alertmanager rules for all critical/high alerts
- STORY: Implement HAProxy active/passive load balancer with Keepalived VIP
- STORY: Configure PostgreSQL streaming replication with Patroni failover
- STORY: Configure Kafka 3-node cluster with replication factor 3
- STORY: Configure Redis Sentinel 3-node cluster

### EPIC-013: Frontend Angular Workspace
- STORY: Configure Angular workspace with NX or standard multi-project structure
- STORY: Build shared UI component library with Angular Material (RTL-aware)
- STORY: Implement runtime language switcher (EN ↔ AR) with BiDi CSS support
- STORY: Implement Angular core library — auth interceptors, API client, NgRx store
- STORY: Build citizen portal — home, application form (SDUI), status tracking, payments
- STORY: Build admin studio — service config, preview panel, user management
- STORY: Build officer dashboard — case queue, case detail, task actions, SLA view
- STORY: Implement WCAG 2.1 Level AA accessibility across all components
- STORY: Implement responsive design (desktop, tablet, mobile breakpoints)

### EPIC-014: Testing & Quality
- STORY: Define and document overall test strategy (unit, integration, E2E, performance, security)
- STORY: Set up Testcontainers-based integration test framework for all services
- STORY: Write Spring Cloud Contract tests for all inter-service API contracts
- STORY: Set up Cypress E2E test framework for Angular apps
- STORY: Write E2E test suites for critical citizen journeys (submit, pay, track)
- STORY: Write E2E test suites for admin configuration journeys
- STORY: Set up Gatling performance tests with 1,000 concurrent user baseline
- STORY: Configure OWASP ZAP automated security scan in staging pipeline
- STORY: Write UAT test scripts for all Phase 1 user stories
- STORY: Define and implement test data management strategy

## Backlog Grooming Checklist
Before each sprint planning, verify each story:
- [ ] Acceptance criteria are testable and unambiguous
- [ ] Story is independently deliverable (no hidden dependencies)
- [ ] Story points estimated by the team (not by PM)
- [ ] BRD requirement ID is linked
- [ ] Technical notes are present for complex stories
- [ ] Dependencies are explicitly Jira-linked

## Story Status Update Rules
When updating Jira stories during execution:
- **In Progress:** Add comment with branch name and PR link when work starts
- **In Review:** Add PR URL to story; tag QA for test case preparation
- **Done:** Add implementation summary, confirm DoD checklist completed, link to wiki if LLD updated
- **Blocked:** Add blocker comment with specific reason and who can resolve; flag in daily standup
