#!/usr/bin/env python3
import os
"""
Bulk-creates all MESP stories in Jira.
Epics already created: MESP-173 to MESP-186
Stories already created: MESP-187 to MESP-191 (first 5 of EPIC-001)
"""

import requests
import json
import sys
from requests.auth import HTTPBasicAuth

JIRA_BASE_URL = "https://mostafashokiel.atlassian.net"
JIRA_EMAIL    = "mostafa.shokiel@gmail.com"
JIRA_TOKEN    = os.environ.get("JIRA_API_TOKEN", "<your-jira-api-token>")
PROJECT_KEY   = "MESP"

AUTH    = HTTPBasicAuth(JIRA_EMAIL, JIRA_TOKEN)
HEADERS = {"Accept": "application/json", "Content-Type": "application/json"}

# Epic keys (already created)
E = {
    1:  "MESP-173",  # Platform Foundation
    2:  "MESP-174",  # Metadata Engine & SDUI
    3:  "MESP-175",  # White Label Studio
    4:  "MESP-176",  # Case Management
    5:  "MESP-177",  # Workflow Engine
    6:  "MESP-178",  # IAM
    7:  "MESP-179",  # Notification Engine
    8:  "MESP-180",  # Payment Integration
    9:  "MESP-181",  # Audit Trail
    10: "MESP-182",  # File Management & OCR
    11: "MESP-183",  # AI Prompt Library
    12: "MESP-184",  # Observability & DevOps
    13: "MESP-185",  # Frontend Angular Workspace
    14: "MESP-186",  # Testing Strategy
}

def adf(text):
    """Wrap plain text in Atlassian Document Format (ADF)."""
    return {
        "type": "doc",
        "version": 1,
        "content": [{
            "type": "paragraph",
            "content": [{"type": "text", "text": text}]
        }]
    }

def story(epic_num, summary, desc="", issue_type="Story"):
    return {
        "fields": {
            "project":   {"key": PROJECT_KEY},
            "issuetype": {"name": issue_type},
            "parent":    {"key": E[epic_num]},
            "summary":   summary,
            "description": adf(desc) if desc else adf(summary),
        }
    }

# ---------------------------------------------------------------------------
# All stories — grouped by epic
# MESP-187..191 already exist (first 5 of EPIC-001), so they are skipped here
# ---------------------------------------------------------------------------
ISSUES = [

    # ── EPIC-001  Platform Foundation (remaining 8) ──────────────────────────
    story(1, "Create Helm chart templates for microservice deployment",
          "Create a reusable Helm chart template covering Deployment, Service, HPA, ConfigMap and Ingress that all microservices parameterise via values.yaml."),
    story(1, "Configure three-environment CI/CD pipeline (dev/staging/prod) with Jenkins/GitLab CI",
          "Build the full CI/CD pipeline: build → test → SonarQube → Docker push → Helm deploy to dev on every merge; to staging on release branches; prod requires manual approval."),
    story(1, "Set up SonarQube quality gate with coverage and security rules",
          "Configure SonarQube MESP quality gate: >= 80% line coverage, 0 blocker/critical issues, OWASP hotspot review mandatory."),
    story(1, "Configure OWASP dependency check in Maven build",
          "Integrate OWASP dependency-check Maven plugin; fail build on any CVSS >= 7. Archive HTML report as CI artefact."),
    story(1, "Set up HashiCorp Vault for secrets management",
          "Deploy HashiCorp Vault in HA mode on Kubernetes. All services fetch secrets at startup via Spring Vault; no credentials in config files or Git."),
    story(1, "Create Flyway migration baseline and schema governance policy",
          "Establish Flyway as the DB migration standard. Create baseline migrations for every service schema. Document naming and no-rollback governance policy."),
    story(1, "Configure Kubernetes namespace and RBAC for each environment",
          "Create eservices-dev, eservices-staging, eservices-prod namespaces with RBAC roles and NetworkPolicy to enforce cross-namespace isolation."),
    story(1, "SPIKE: Evaluate and select on-premise Kubernetes distribution (RKE2 vs kubeadm)",
          "Timeboxed 3-day spike comparing RKE2 and kubeadm on ease of upgrade, HA, security hardening. Output: ADR-001 in docs/adr/.",
          issue_type="Task"),

    # ── EPIC-002  Metadata Engine & SDUI (13) ────────────────────────────────
    story(2, "Design and implement MetadataService domain model (ServiceDefinition aggregate)",
          "Model the ServiceDefinition aggregate root with FieldDefinition, ConditionRule, ValidationRule, DocumentDefinition, FeeDefinition value objects inside metadata-service."),
    story(2, "Implement CRUD APIs for ServiceDefinition, FieldDefinition, and ConditionRule",
          "Expose REST endpoints: POST/GET/PUT/DELETE for ServiceDefinition and its FieldDefinition and ConditionRule child entities. OpenAPI spec required."),
    story(2, "Implement CRUD APIs for ValidationRule, DocumentDefinition, FeeDefinition",
          "Expose REST endpoints for ValidationRule, DocumentDefinition and FeeDefinition management under a ServiceDefinition context."),
    story(2, "Implement CRUD APIs for WorkflowDefinition and NotificationTemplate metadata",
          "Expose REST endpoints to create and manage WorkflowDefinition and NotificationTemplate metadata entities within metadata-service."),
    story(2, "Build SDUI Engine — ComponentDescriptor resolver from FieldDefinition metadata",
          "Implement the SDUI Engine that takes a ServiceDefinition and returns a list of ComponentDescriptors ready for the Angular renderer."),
    story(2, "Implement conditional field logic processor (show/hide/require rules)",
          "Evaluate ConditionRule expressions at runtime to produce show/hide/require directives in the ComponentDescriptor payload."),
    story(2, "Implement localisation resolver — return EN/AR labels from metadata",
          "Resolve field labels, placeholders, and validation messages in English and Arabic based on the Accept-Language header."),
    story(2, "Build SDUI Angular renderer — dynamic component factory from ComponentDescriptor",
          "Create an Angular dynamic component factory in @eservices/sdui that reads a ComponentDescriptor array and renders the correct component for each entry."),
    story(2, "Implement all SDUI component types (TextInput, Dropdown, DatePicker, FileUpload, etc.)",
          "Implement TextInput, Textarea, Dropdown, MultiSelect, DatePicker, DateRangePicker, FileUpload, Checkbox, Radio, Signature, and Static-Text SDUI components."),
    story(2, "Implement metadata versioning and rollback capability",
          "Version every change to a ServiceDefinition. Provide an API endpoint to list versions and roll back to any previous version."),
    story(2, "Cache SDUI descriptors in Redis with Kafka-driven invalidation",
          "Cache resolved ComponentDescriptor payloads in Redis. Publish a metadata.definition.updated Kafka event on every change to invalidate affected cache entries."),
    story(2, "Build real-time preview API for White Label Studio",
          "Expose a GET /api/v1/metadata/preview/{serviceId} endpoint that returns the latest unsaved draft descriptor for use by the Studio preview panel."),
    story(2, "SPIKE: Benchmark SDUI descriptor resolution performance under 500 concurrent users",
          "Timeboxed spike using Gatling to benchmark descriptor resolution under 500 concurrent users. Output: performance report and recommended cache TTL.",
          issue_type="Task"),

    # ── EPIC-003  White Label Studio (10) ────────────────────────────────────
    story(3, "Build Admin Studio Angular app shell with navigation and auth guard",
          "Create the admin-studio app shell with top-nav, side-nav, and route-level auth guard that redirects unauthenticated users to Keycloak login."),
    story(3, "Implement Field Configuration UI — add/edit/remove fields with drag-and-drop ordering",
          "Build a drag-and-drop field list UI in Admin Studio that lets admins add, edit, reorder, and delete FieldDefinitions with live validation."),
    story(3, "Implement Conditional Rule builder UI with AND/OR logic support",
          "Build a visual rule builder with AND/OR grouping that writes ConditionRule JSON to the metadata API on save."),
    story(3, "Implement Validation Rule configuration UI per field",
          "Allow admins to attach validation rules (required, regex, min/max length, min/max value) to any field from a configuration panel."),
    story(3, "Implement Document Requirement configuration UI with OCR toggle",
          "Build a UI panel to add/edit DocumentDefinitions per service, including document type, allowed formats, max size, and an OCR-validation toggle."),
    story(3, "Implement Fee Structure configuration UI with dynamic pricing rules",
          "Allow admins to define fixed, percentage, and expression-based fee rules per service, with a formula builder and currency selector."),
    story(3, "Implement Add-on Services linking UI",
          "Build a UI to link optional add-on services to a primary service definition, with display ordering and conditional availability rules."),
    story(3, "Implement real-time preview panel showing citizen and admin views side-by-side",
          "Embed the SDUI renderer in Admin Studio to show a live preview of the citizen form and the officer view side-by-side as configuration changes are made."),
    story(3, "Implement configuration versioning UI with diff view and rollback action",
          "Show a version history timeline for each service configuration. Provide a diff view between any two versions and a one-click rollback action."),
    story(3, "Implement dual-approval workflow for fee configuration changes",
          "Fee changes must be approved by two distinct ADMIN users before they become active. Implement the approval request, notification, and confirmation flow."),

    # ── EPIC-004  Case Management (10) ───────────────────────────────────────
    story(4, "Design and implement Case aggregate root with state machine",
          "Implement the Case aggregate in case-service with a state machine covering: DRAFT, SUBMITTED, IN_REVIEW, ADDITIONAL_INFO_REQUESTED, APPROVED, REJECTED, CLOSED."),
    story(4, "Implement case submission API (POST /api/v1/cases) with metadata-driven validation",
          "Accept a case submission payload, validate all field values against the ServiceDefinition's ValidationRules, and persist the Case aggregate."),
    story(4, "Implement case status transition APIs with event publishing to Kafka",
          "Expose PUT /api/v1/cases/{id}/transitions endpoint. On each valid transition, publish a case.application.status_changed Kafka event."),
    story(4, "Implement CQRS read model for case dashboard — denormalised query view",
          "Build a read-side projection that consumes Kafka case events and maintains a denormalised CaseSummary view in a query-optimised PostgreSQL table."),
    story(4, "Build Officer Dashboard case list with filtering, sorting, and SLA indicators",
          "Render the officer case queue with columns for case ID, applicant, service, status, assigned officer, and SLA deadline. Support filter and sort on all columns."),
    story(4, "Implement case detail view with timeline, documents, and notes",
          "Show full case detail: applicant data, submitted documents, status timeline with timestamps, officer notes, and available transition actions."),
    story(4, "Implement Additional Information Request flow (officer → applicant)",
          "Allow officers to request additional info. Notify the applicant, move the case to ADDITIONAL_INFO_REQUESTED, and let the applicant respond with new documents/data."),
    story(4, "Implement bulk case actions (approve, reject, escalate) with audit logging",
          "Allow officers to select multiple cases and apply approve/reject/escalate in one action. Each action must produce an audit event per case."),
    story(4, "Implement case search API with full-text and filter support",
          "Expose GET /api/v1/cases/search supporting full-text search on applicant name/case ID and filters on status, service type, and date range."),
    story(4, "Build citizen portal case tracking page with status timeline",
          "Show the citizen a status timeline for each of their submitted applications, with human-readable status labels in EN/AR and next-action hints."),

    # ── EPIC-005  Workflow Engine (9) ─────────────────────────────────────────
    story(5, "Integrate Camunda BPMN engine as embedded Spring Boot service",
          "Add Camunda as an embedded engine inside workflow-engine service. Configure datasource, job executor, and REST API exposure on an internal port."),
    story(5, "Implement BPMN process deployment API from WorkflowDefinition metadata",
          "On WorkflowDefinition publish, generate and deploy a BPMN 2.0 XML process definition to the Camunda engine automatically."),
    story(5, "Implement User Task routing to role queues with RBAC integration",
          "Assign Camunda User Tasks to candidate groups derived from the IAM RBAC role store. Officers in the matching role see the task in their queue."),
    story(5, "Implement Service Task execution via Kafka event dispatch",
          "Implement Camunda Service Tasks as Kafka producers. The target microservice consumes the event and publishes a completion event back to the engine."),
    story(5, "Implement Parallel Gateway support for concurrent task branches",
          "Support BPMN Parallel Gateways to split workflow execution into concurrent branches and synchronise on the joining gateway."),
    story(5, "Implement SLA Timer Boundary Events with escalation task creation",
          "Attach timer boundary events to User Tasks. On SLA breach, cancel the current task and create an escalation task assigned to the supervisor role."),
    story(5, "Implement process variable management and expression evaluation",
          "Allow process variables to be read and written at each step. Support FEEL/JUEL expression evaluation for gateway conditions and task assignments."),
    story(5, "Build workflow monitoring dashboard for operations view",
          "Build a Grafana/Kibana dashboard showing active process instances, task age distribution, SLA compliance rate, and stuck process alerts."),
    story(5, "SPIKE: Evaluate Camunda 7 vs Camunda 8 for on-premise BPMN execution",
          "Compare Camunda 7 (embedded) and Camunda 8 (Zeebe) on on-premise deployment complexity, licensing, migration path, and performance. Output: ADR-002.",
          issue_type="Task"),

    # ── EPIC-006  IAM (8) ────────────────────────────────────────────────────
    story(6, "Deploy and configure Keycloak on-premise with realm setup",
          "Deploy Keycloak in HA mode on Kubernetes. Create the eservices realm with client registrations for all three Angular apps and all backend services."),
    story(6, "Implement OIDC SSO integration for all three Angular apps",
          "Integrate Keycloak OIDC login into citizen-portal, admin-studio, and officer-dashboard using the Angular Keycloak adapter with silent token refresh."),
    story(6, "Implement MFA (TOTP) enforcement for ADMIN and OFFICER roles in Keycloak",
          "Configure Keycloak authentication flows to require TOTP for any user with ADMIN or OFFICER roles. Provide a setup guide for enrolling authenticator apps."),
    story(6, "Build IAM Service — RBAC permission store and enforcement API",
          "Implement iam-service with a permission store mapping roles to resources/actions. Expose a POST /api/v1/iam/authorize endpoint for policy enforcement."),
    story(6, "Implement API Gateway JWT validation and X-User header injection",
          "Configure api-gateway to validate Bearer JWTs issued by Keycloak on every inbound request and inject X-User-Id, X-User-Roles headers for downstream services."),
    story(6, "Build User Management UI in Admin Studio (create, assign roles, deactivate)",
          "Allow ADMIN users to create new users, assign/revoke roles, reset passwords, and deactivate accounts from the Admin Studio user management screen."),
    story(6, "Implement session timeout and concurrent session control",
          "Configure Keycloak to expire idle sessions after 30 minutes and limit each user to a single active session, with a clear message on forced logout."),
    story(6, "Implement password policy and breach detection integration",
          "Enforce minimum 12-character passwords with complexity rules. Integrate with HaveIBeenPwned API to block passwords found in known breach databases."),

    # ── EPIC-007  Notification Engine (7) ────────────────────────────────────
    story(7, "Build Notification Service with Kafka consumer for all domain event topics",
          "Create notification-service with Kafka consumers for case, payment, and workflow event topics. Route each event to the appropriate notification handler."),
    story(7, "Implement Email notification channel with configurable SMTP/API adapter",
          "Build an email channel adapter supporting both SMTP relay and HTTP API providers (e.g. SendGrid). Configuration is per-environment via Vault."),
    story(7, "Implement SMS notification channel with pluggable provider adapter",
          "Build an SMS channel with a provider-agnostic adapter interface. Include a reference implementation for a REST-based SMS gateway."),
    story(7, "Implement notification template management API (create/edit/preview EN/AR templates)",
          "Expose CRUD endpoints for NotificationTemplate with EN and AR content fields. Include a POST /preview endpoint that renders the template with sample variables."),
    story(7, "Implement notification delivery log and retry mechanism (3 attempts + DLQ)",
          "Persist every delivery attempt with status, timestamp, and provider response. Retry failed deliveries up to 3 times with exponential back-off. Route to DLQ on exhaustion."),
    story(7, "Build notification preference management for applicants",
          "Allow applicants to choose which event types trigger notifications and via which channels (email, SMS), stored per user in the notification-service."),
    story(7, "Implement WhatsApp Business API adapter (Phase 2)",
          "Build a WhatsApp Business API channel adapter following the same provider-adapter interface. Marked Phase 2; scaffold the interface in Phase 1."),

    # ── EPIC-008  Payment Integration (7) ────────────────────────────────────
    story(8, "Build Payment Service with Noqodi adapter implementing PaymentGatewayAdapter interface",
          "Create payment-service with a PaymentGatewayAdapter interface. Implement the NoqodiAdapter that handles authentication, currency, and request signing."),
    story(8, "Implement payment initiation API — generate Noqodi redirect/hosted page URL",
          "Expose POST /api/v1/payments/initiate. Create a payment record, call Noqodi to generate a hosted-page URL, return it to the citizen portal for redirect."),
    story(8, "Implement payment callback webhook handler and status update flow",
          "Handle Noqodi callback POST, validate HMAC signature, update payment status, and publish a payment.transaction.completed or .failed Kafka event."),
    story(8, "Publish payment events to Kafka to trigger workflow transitions",
          "On payment.transaction.completed, publish to the workflow-engine Kafka topic to trigger the next BPMN step automatically."),
    story(8, "Implement reconciliation report generation (daily/monthly CSV/PDF export)",
          "Build a scheduled job that produces daily and monthly reconciliation reports comparing internal payment records against Noqodi settlement data. Export as CSV and PDF."),
    story(8, "Build payment history and receipt view in citizen portal",
          "Show citizens a paginated list of their payments with amount, date, status, and a downloadable PDF receipt for completed transactions."),
    story(8, "Implement payment retry flow for failed transactions",
          "When a payment fails, notify the citizen, keep the case in PAYMENT_PENDING state, and allow re-initiation via the citizen portal within a configurable window."),

    # ── EPIC-009  Audit Trail (6) ─────────────────────────────────────────────
    story(9, "Build Audit Service as append-only Kafka consumer writing to Elasticsearch",
          "Create audit-service consuming all domain Kafka topics. Write each event as an immutable AuditEntry document to Elasticsearch index audit-{yyyy.MM}."),
    story(9, "Implement SHA-256 hash chaining for tamper-evident audit log",
          "Compute SHA-256(previous_hash + entry_content) for every AuditEntry. Expose a chain-verification endpoint that detects any tampered record."),
    story(9, "Implement before/after snapshot capture for all configuration change events",
          "On any metadata or configuration change, capture the full before and after JSON snapshots and store them in the AuditEntry payload."),
    story(9, "Build audit log search and filter API (by user, date range, action type)",
          "Expose GET /api/v1/audit/search with filters: userId, dateFrom, dateTo, actionType, resourceType. Returns paginated AuditEntry results."),
    story(9, "Build compliance export API — exportable audit report (CSV/PDF)",
          "Expose POST /api/v1/audit/export that runs a filtered query and returns a downloadable CSV or PDF compliance report."),
    story(9, "Implement 7-year retention policy with cold storage tier migration",
          "Configure an ILM policy in Elasticsearch to move audit indices older than 1 year to a cold tier and delete indices older than 7 years automatically."),

    # ── EPIC-010  File Management & OCR (6) ──────────────────────────────────
    story(10, "Build File Service with MinIO storage adapter",
           "Create file-service with a StorageAdapter interface backed by MinIO (S3-compatible). Support upload, download, presigned URL generation, and delete."),
    story(10, "Implement document upload API with format and size validation per DocumentDefinition",
           "Validate uploaded files against the DocumentDefinition for allowed MIME types and max file size before storing. Return a 400 with a clear error on violation."),
    story(10, "Integrate ClamAV virus scanner — synchronous scan on every document upload",
           "Call ClamAV clamd via TCP socket synchronously on every upload. Reject the file and return 422 if a virus signature is detected."),
    story(10, "Implement OCR adapter for document integrity validation",
           "Implement an OCR adapter that extracts text from uploaded documents and verifies key fields (e.g. ID number, name) match the submitted form data."),
    story(10, "Implement async OCR processing flow with SCANNING status and completion event",
           "After upload acceptance, set document status to SCANNING and process OCR asynchronously. Publish file.document.ocr_completed or .ocr_failed Kafka events on completion."),
    story(10, "Build document viewer Angular component (PDF preview, image preview)",
           "Create a reusable @eservices/sdui DocumentViewer component that renders PDF files via a PDF.js viewer and images via a lightbox for use in case detail views."),

    # ── EPIC-011  AI Prompt Library (6) ──────────────────────────────────────
    story(11, "Define and document all prompt templates (DDD service, Angular component, test, BPMN, migration)",
            "Author and version-control prompt templates for: DDD service scaffold, Angular feature module, unit/integration test, BPMN process, and Flyway migration generation."),
    story(11, "Build AI Scaffold CLI tool (eservices-scaffold) with prompt orchestration engine",
            "Build a Node.js CLI (eservices-scaffold) that accepts a schema description, selects the appropriate prompt template, calls the AI API, and writes the generated files."),
    story(11, "Implement backend DDD service generation from prompt + entity description",
            "The CLI generates a full DDD Spring Boot service skeleton (aggregate, repository, application service, REST controller, Flyway migration) from a plain-text entity description."),
    story(11, "Implement Angular feature module generation from prompt + metadata",
            "The CLI generates an Angular feature module with component, service, NgRx store, and routing from a ServiceDefinition JSON input."),
    story(11, "Implement test case generation prompt (unit, integration, and UAT)",
            "Given a class or user story description, the CLI generates: JUnit 5 unit tests, Testcontainers integration tests, and a Gherkin UAT script."),
    story(11, "Integrate scaffold CLI with Admin Studio blueprinting UI (Phase 2)",
            "Expose a scaffolding action in Admin Studio that calls the CLI via a backend API to generate service code from the current ServiceDefinition. Phase 2 deliverable."),

    # ── EPIC-012  Observability & DevOps (10) ────────────────────────────────
    story(12, "Deploy ELK stack (Elasticsearch, Logstash, Kibana) on dedicated ops node",
            "Deploy Elasticsearch, Logstash, and Kibana on the ops node. Configure Logstash pipelines to ingest logs from all microservice pods."),
    story(12, "Configure Log4j2 structured JSON logging with traceId/spanId across all services",
            "Configure Log4j2 in every microservice to emit structured JSON logs including traceId, spanId, service name, and log level."),
    story(12, "Deploy Prometheus and configure Spring Boot Actuator scrape targets",
            "Deploy Prometheus. Configure scrape jobs for all Spring Boot Actuator /actuator/prometheus endpoints and set a 15s scrape interval."),
    story(12, "Build Grafana dashboards (service health, SLA, JVM, Kafka lag, DB pool)",
            "Create Grafana dashboards for: service health overview, SLA compliance, JVM memory/GC, Kafka consumer lag per topic, and HikariCP pool utilisation."),
    story(12, "Deploy Jaeger and configure OpenTelemetry Java Agent on all services",
            "Deploy Jaeger all-in-one for dev and a production-grade collector for staging/prod. Attach the OpenTelemetry Java Agent to all service JVM start commands."),
    story(12, "Configure Prometheus Alertmanager with all critical/high alert rules",
            "Define alert rules for: service down, error rate > 5%, p99 latency > 2s, Kafka consumer lag > 10k, disk usage > 80%, PostgreSQL replication lag > 30s."),
    story(12, "Implement HAProxy active/passive load balancer with Keepalived VIP",
            "Configure HAProxy as a Layer 7 load balancer for the API Gateway with an active/passive pair using Keepalived for VIP failover on the ingress tier."),
    story(12, "Configure PostgreSQL streaming replication with Patroni automatic failover",
            "Set up Patroni managing a 3-node PostgreSQL cluster with streaming replication. Automatic leader election and failover within 30 seconds of primary failure."),
    story(12, "Configure Kafka 3-node cluster with replication factor 3 and ISR=2",
            "Deploy a 3-broker Kafka cluster with replication.factor=3 and min.insync.replicas=2. Configure topic defaults and Zookeeper/KRaft quorum as appropriate."),
    story(12, "Configure Redis Sentinel 3-node cluster for session HA",
            "Deploy Redis with 1 primary and 2 replicas managed by Sentinel. Ensure Spring Session auto-reconnects on failover within 5 seconds."),

    # ── EPIC-013  Frontend Angular Workspace (9) ─────────────────────────────
    story(13, "Configure Angular workspace with NX multi-project structure and shared libs",
            "Configure the NX workspace with eslint, prettier, jest, and Cypress as the default toolchain. Define tagging rules to enforce library boundaries."),
    story(13, "Build shared UI component library with Angular Material (RTL-aware)",
            "Create @eservices/ui-components with Angular Material themed components that support both LTR and RTL layouts using CSS logical properties."),
    story(13, "Implement runtime EN/AR language switcher with BiDi CSS support",
            "Implement a language switcher that reloads i18n bundles at runtime, flips the document direction attribute, and applies BiDi CSS logical properties without a page reload."),
    story(13, "Implement Angular core library — auth interceptors, API client, NgRx store",
            "Build @eservices/core with: Keycloak auth HTTP interceptor, typed API client generator from OpenAPI specs, and root NgRx store with devtools integration."),
    story(13, "Build citizen portal — home, SDUI application form, status tracking, payments",
            "Implement the citizen-portal app: landing page, dynamic SDUI application form, case status tracking timeline, and payment initiation and confirmation screens."),
    story(13, "Build admin studio — service config, preview panel, user management, audit view",
            "Implement the admin-studio app: service configuration wizard, live SDUI preview panel, user management screen, and audit log viewer."),
    story(13, "Build officer dashboard — case queue, case detail, task actions, SLA indicators",
            "Implement the officer-dashboard app: paginated case queue with SLA badges, case detail with timeline, task action buttons, and bulk-action toolbar."),
    story(13, "Implement WCAG 2.1 Level AA accessibility across all shared and feature components",
            "Audit and remediate all components against WCAG 2.1 AA criteria: keyboard navigation, focus management, ARIA labels, colour contrast ratios >= 4.5:1."),
    story(13, "Implement responsive design for desktop, tablet, and mobile breakpoints",
            "Apply responsive layouts (1280px desktop, 768px tablet, 375px mobile) to all three apps. Validate with browser dev tools and real device testing."),

    # ── EPIC-014  Testing Strategy (10) ──────────────────────────────────────
    story(14, "Define and document overall test strategy (unit, integration, E2E, performance, security)",
            "Produce a test strategy document covering test types, coverage targets, toolchain, environments, data strategy, and ownership. Publish to docs/testing/."),
    story(14, "Set up Testcontainers-based integration test framework with reusable base class",
            "Create a shared test-support library with a BaseIntegrationTest class that starts PostgreSQL, Kafka, and Redis containers and provides Spring context configuration."),
    story(14, "Write Spring Cloud Contract tests for all inter-service API contracts",
            "Define consumer-driven contracts for all service-to-service API calls using Spring Cloud Contract. Run provider verification in each service's CI pipeline."),
    story(14, "Set up Cypress E2E test framework with Page Object Model and custom commands",
            "Configure Cypress in the Angular workspace with Page Object Model pattern, custom cy commands for login/logout, and CI integration via cypress-github-action."),
    story(14, "Write E2E test suites for critical citizen journeys (submit, pay, track application)",
            "Write Cypress E2E tests covering: citizen registration, service discovery, dynamic form submission, payment flow, and application status tracking."),
    story(14, "Write E2E test suites for admin configuration journeys in White Label Studio",
            "Write Cypress E2E tests covering: service creation, field configuration, conditional rule setup, preview validation, fee configuration, and dual-approval flow."),
    story(14, "Set up Gatling performance tests with 1000 concurrent user baseline scenarios",
            "Create Gatling simulation classes for: case submission, SDUI descriptor resolution, and case list query. Baseline: 1000 concurrent users, p99 < 2s, error rate < 1%."),
    story(14, "Configure OWASP ZAP automated security scan in staging CI/CD pipeline",
            "Integrate OWASP ZAP baseline scan into the staging deployment pipeline. Fail the pipeline on any HIGH risk finding. Archive the HTML report as a CI artefact."),
    story(14, "Write UAT test scripts for all Phase 1 user stories",
            "Produce Gherkin-format UAT scripts for every Phase 1 story, covering happy path and key error paths. Store in docs/uat/ and link each script to its Jira story."),
    story(14, "Define and implement test data management strategy with seeding scripts",
            "Define a test data strategy (fixtures, factories, database seeding). Implement seed scripts for dev and staging environments covering all service domains."),
]

# ---------------------------------------------------------------------------
# Bulk create — 50 issues per batch
# ---------------------------------------------------------------------------
def bulk_create(issues):
    url = f"{JIRA_BASE_URL}/rest/api/3/issue/bulk"
    payload = {"issueUpdates": issues}
    resp = requests.post(url, auth=AUTH, headers=HEADERS, data=json.dumps(payload))
    if resp.status_code not in (200, 201):
        print(f"ERROR {resp.status_code}: {resp.text}")
        sys.exit(1)
    return resp.json()

def main():
    total = len(ISSUES)
    print(f"Creating {total} issues in batches of 50...")
    created = []
    for i in range(0, total, 50):
        batch = ISSUES[i:i+50]
        print(f"  Batch {i//50 + 1}: issues {i+1}–{min(i+50, total)}")
        result = bulk_create(batch)
        keys = [iss.get("key", "?") for iss in result.get("issues", [])]
        created.extend(keys)
        print(f"    Created: {keys[0]} … {keys[-1]}")

    print(f"\nDone. {len(created)} issues created: {created[0]} to {created[-1]}")

if __name__ == "__main__":
    main()
