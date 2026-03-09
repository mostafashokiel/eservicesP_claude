#!/usr/bin/env node
/**
 * MESP Jira Story Creator
 * ========================
 * Run this script with Claude Code (PRODUCT_MANAGER agent active)
 * to bulk-create all epics and stories in Jira.
 *
 * Prerequisites:
 *   export JIRA_BASE_URL=https://your-org.atlassian.net
 *   export JIRA_API_TOKEN=your_api_token
 *   export JIRA_USER_EMAIL=your@email.com
 *   export JIRA_PROJECT_KEY=MESP   (or your actual key)
 *
 * Usage:
 *   node create-jira-stories.js --dry-run     # Preview without creating
 *   node create-jira-stories.js               # Create all items
 *   node create-jira-stories.js --epic 001    # Create only Epic 001 and its stories
 */

const https = require('https');
const { URL } = require('url');

const CONFIG = {
  baseUrl: process.env.JIRA_BASE_URL,
  token: process.env.JIRA_API_TOKEN,
  email: process.env.JIRA_USER_EMAIL,
  projectKey: process.env.JIRA_PROJECT_KEY || 'MESP',
  dryRun: process.argv.includes('--dry-run'),
  onlyEpic: process.argv.includes('--epic') 
    ? process.argv[process.argv.indexOf('--epic') + 1] 
    : null,
};

// ─── Validation ────────────────────────────────────────────────────────────
if (!CONFIG.baseUrl || !CONFIG.token || !CONFIG.email) {
  console.error('❌ Missing required environment variables: JIRA_BASE_URL, JIRA_API_TOKEN, JIRA_USER_EMAIL');
  process.exit(1);
}

// ─── Jira API Helper ───────────────────────────────────────────────────────
async function jiraRequest(method, path, body = null) {
  if (CONFIG.dryRun) {
    console.log(`[DRY RUN] ${method} ${path}`, body ? JSON.stringify(body, null, 2).substring(0, 200) : '');
    return { id: `DRY-${Math.random().toString(36).substr(2, 6)}`, key: `${CONFIG.projectKey}-DRY` };
  }

  return new Promise((resolve, reject) => {
    const url = new URL(`${CONFIG.baseUrl}/rest/api/3${path}`);
    const auth = Buffer.from(`${CONFIG.email}:${CONFIG.token}`).toString('base64');
    const bodyStr = body ? JSON.stringify(body) : null;

    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method,
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(bodyStr ? { 'Content-Length': Buffer.byteLength(bodyStr) } : {})
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(data ? JSON.parse(data) : {});
        } else {
          reject(new Error(`Jira API Error ${res.statusCode}: ${data}`));
        }
      });
    });

    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

// ─── Epic & Story Data ─────────────────────────────────────────────────────
const EPICS = [
  {
    ref: '001',
    summary: 'Platform Foundation: DDD template, CI/CD, security baseline',
    description: 'Establish the complete project skeleton including monorepo structure, Java DDD template, Angular workspace, CI/CD pipelines, security tooling, and infrastructure primitives.',
    phase: 1,
    stories: [
      { summary: 'Set up monorepo with backend/frontend/infra/docs structure and README', points: 3, priority: 'Highest', brd: 'NFR-Maintainability' },
      { summary: 'Create Java Spring Boot DDD project template with base packages and build config', points: 5, priority: 'Highest', brd: 'NFR-Maintainability' },
      { summary: 'Create Angular workspace with three app shells and shared library structure', points: 5, priority: 'Highest', brd: 'NFR-Maintainability' },
      { summary: 'Configure GitHub repository with branch protection rules and PR templates', points: 2, priority: 'High', brd: 'NFR-Maintainability' },
      { summary: 'Create Docker base images for all services (Java 17, Node 20)', points: 2, priority: 'High', brd: 'NFR-Maintainability' },
      { summary: 'Create Helm chart templates for microservice deployment', points: 3, priority: 'High', brd: 'NFR-Scalability' },
      { summary: 'Configure three-environment CI/CD pipeline (dev/staging/prod)', points: 8, priority: 'Highest', brd: 'NFR-Maintainability' },
      { summary: 'Set up SonarQube quality gate with coverage and security rules', points: 3, priority: 'High', brd: 'NFR-Maintainability' },
      { summary: 'Configure OWASP dependency check in Maven build pipeline', points: 2, priority: 'High', brd: 'IAM-001' },
      { summary: 'Set up HashiCorp Vault for secrets management', points: 3, priority: 'High', brd: 'NFR-Security' },
      { summary: 'Create Flyway migration baseline and schema governance policy', points: 2, priority: 'High', brd: 'NFR-Maintainability' },
      { summary: 'Configure Kubernetes namespaces and RBAC for all environments', points: 3, priority: 'High', brd: 'NFR-Scalability' },
      { summary: '[SPIKE] Evaluate and select on-premise Kubernetes distribution (RKE2 vs kubeadm)', points: 3, priority: 'High', brd: 'NFR-Scalability', type: 'Spike' },
    ]
  },
  {
    ref: '002',
    summary: 'Metadata Engine & Server-Driven UI (SDUI)',
    description: 'Build the metadata persistence layer and the SDUI runtime engine that transforms stored metadata into dynamic UI component descriptors at request time.',
    phase: 1,
    stories: [
      { summary: 'Design and implement MetadataService domain model (ServiceDefinition aggregate)', points: 5, priority: 'Highest', brd: 'WLS-001' },
      { summary: 'Implement CRUD APIs for ServiceDefinition and FieldDefinition with ConditionRule', points: 5, priority: 'Highest', brd: 'WLS-001,WLS-002' },
      { summary: 'Implement CRUD APIs for ValidationRule, DocumentDefinition, and FeeDefinition', points: 5, priority: 'Highest', brd: 'WLS-002,WLS-007,WLS-009' },
      { summary: 'Implement CRUD APIs for WorkflowDefinition and NotificationTemplate metadata', points: 3, priority: 'High', brd: 'CM-002' },
      { summary: 'Build SDUI Engine — ComponentDescriptor resolver from FieldDefinition metadata', points: 8, priority: 'Highest', brd: 'WLS-005' },
      { summary: 'Implement conditional field logic processor (show/hide/require rules)', points: 5, priority: 'Highest', brd: 'WLS-002' },
      { summary: 'Implement localisation resolver — return EN/AR labels from metadata at runtime', points: 3, priority: 'Highest', brd: 'NFR-Localization' },
      { summary: 'Build SDUI Angular renderer using dynamic component factory from ComponentDescriptor', points: 8, priority: 'Highest', brd: 'WLS-005' },
      { summary: 'Implement all SDUI component types (TextInput, Dropdown, DatePicker, FileUpload, etc.)', points: 5, priority: 'High', brd: 'WLS-002' },
      { summary: 'Implement metadata versioning with version history and rollback capability', points: 5, priority: 'High', brd: 'WLS-006' },
      { summary: 'Cache SDUI descriptors in Redis with Kafka-driven cache invalidation', points: 3, priority: 'High', brd: 'NFR-Performance' },
      { summary: 'Build real-time preview API for White Label Studio live configuration preview', points: 3, priority: 'High', brd: 'WLS-005' },
      { summary: '[SPIKE] Benchmark SDUI descriptor resolution performance under 500 concurrent users', points: 3, priority: 'Medium', brd: 'NFR-Performance', type: 'Spike' },
    ]
  },
  {
    ref: '003',
    summary: 'White Label Studio: Fields, Rules, Documents, Fees',
    description: 'The no-code administrative configuration hub where business administrators define and manage all aspects of eServices including form fields, eligibility rules, document requirements, fee structures, and real-time preview.',
    phase: 1,
    stories: [
      { summary: 'Build Admin Studio Angular app shell with navigation, routing, and auth guard', points: 3, priority: 'Highest', brd: 'WLS-001' },
      { summary: 'Implement Field Configuration UI with add/edit/remove and drag-and-drop ordering', points: 5, priority: 'Highest', brd: 'WLS-002' },
      { summary: 'Implement Conditional Rule builder UI with AND/OR multi-condition logic', points: 8, priority: 'High', brd: 'WLS-004' },
      { summary: 'Implement Validation Rule configuration UI with per-field settings', points: 3, priority: 'High', brd: 'WLS-002' },
      { summary: 'Implement Document Requirement configuration UI with OCR toggle per document', points: 3, priority: 'High', brd: 'WLS-007,WLS-008' },
      { summary: 'Implement Fee Structure configuration UI with dynamic pricing rules', points: 5, priority: 'High', brd: 'WLS-009' },
      { summary: 'Implement Add-on Services linking UI for optional service associations', points: 3, priority: 'Medium', brd: 'WLS-010' },
      { summary: 'Implement real-time preview panel showing citizen and admin views side-by-side', points: 5, priority: 'Highest', brd: 'WLS-005' },
      { summary: 'Implement configuration versioning UI with diff view and rollback action', points: 5, priority: 'High', brd: 'WLS-006' },
      { summary: 'Implement dual-approval workflow for fee configuration changes', points: 3, priority: 'High', brd: 'WLS-011' },
    ]
  },
  {
    ref: '004',
    summary: 'Case Management & Application Lifecycle',
    description: 'The core case lifecycle engine tracking applications from draft submission through review and final decision, with a CQRS read model for dashboard performance.',
    phase: 1,
    stories: [
      { summary: 'Design and implement Case aggregate root with full state machine', points: 8, priority: 'Highest', brd: 'CM-001' },
      { summary: 'Implement case submission API (POST /api/v1/cases) with metadata-driven validation', points: 5, priority: 'Highest', brd: 'CM-001' },
      { summary: 'Implement case status transition APIs with Kafka event publishing', points: 5, priority: 'Highest', brd: 'CM-001' },
      { summary: 'Implement CQRS read model for case dashboard — denormalised query view', points: 5, priority: 'High', brd: 'CM-001' },
      { summary: 'Build Officer Dashboard case list with filtering, sorting, and SLA indicators', points: 5, priority: 'High', brd: 'CM-004' },
      { summary: 'Implement case detail view with timeline, documents, and officer notes', points: 5, priority: 'High', brd: 'CM-001' },
      { summary: 'Implement Additional Information Request flow (officer requests, applicant responds)', points: 3, priority: 'High', brd: 'CM-005' },
      { summary: 'Implement bulk case actions (approve, reject, escalate) with full audit logging', points: 3, priority: 'Medium', brd: 'CM-006' },
      { summary: 'Implement case search API with full-text and multi-filter support', points: 3, priority: 'Medium', brd: 'CM-001' },
      { summary: 'Build citizen portal case tracking page with status timeline and notifications', points: 5, priority: 'High', brd: 'CM-001' },
    ]
  },
  {
    ref: '005',
    summary: 'Workflow Engine (BPMN) & SLA Management',
    description: 'BPMN 2.0 workflow execution engine supporting human tasks, service tasks, parallel gateways, and SLA timer boundary events for automated escalation.',
    phase: 1,
    stories: [
      { summary: '[SPIKE] Evaluate Camunda 7 vs Camunda 8 for on-premise BPMN execution requirements', points: 3, priority: 'Highest', brd: 'CM-002', type: 'Spike' },
      { summary: 'Integrate Camunda BPMN engine as embedded Spring Boot workflow service', points: 8, priority: 'Highest', brd: 'CM-002' },
      { summary: 'Implement BPMN process deployment API from WorkflowDefinition metadata', points: 5, priority: 'Highest', brd: 'CM-002' },
      { summary: 'Implement User Task routing to role queues with RBAC role integration', points: 5, priority: 'High', brd: 'CM-002' },
      { summary: 'Implement Service Task execution via Kafka event dispatch and completion events', points: 5, priority: 'High', brd: 'CM-002' },
      { summary: 'Implement Parallel Gateway support for concurrent task branches', points: 5, priority: 'High', brd: 'CM-002' },
      { summary: 'Implement SLA Timer Boundary Events with automated escalation task creation', points: 5, priority: 'High', brd: 'CM-004' },
      { summary: 'Implement process variable management and BPMN expression evaluation', points: 3, priority: 'Medium', brd: 'CM-002' },
    ]
  },
  {
    ref: '006',
    summary: 'Identity & Access Management (IAM/UMS)',
    description: 'Complete IAM solution with Keycloak SSO, MFA, platform-native RBAC enforcement, user management UI, and session controls.',
    phase: 1,
    stories: [
      { summary: 'Deploy and configure Keycloak on-premise with realm, clients, and roles setup', points: 5, priority: 'Highest', brd: 'IAM-001' },
      { summary: 'Implement OIDC SSO integration for all three Angular applications', points: 5, priority: 'Highest', brd: 'IAM-001' },
      { summary: 'Implement MFA (TOTP) enforcement for ADMIN and OFFICER roles in Keycloak', points: 3, priority: 'Highest', brd: 'IAM-002' },
      { summary: 'Build IAM Service — RBAC permission store and fine-grained enforcement API', points: 5, priority: 'Highest', brd: 'IAM-003' },
      { summary: 'Implement API Gateway JWT validation with X-User-Id and X-Roles header injection', points: 5, priority: 'Highest', brd: 'IAM-003' },
      { summary: 'Build User Management UI in Admin Studio (create users, assign roles, deactivate)', points: 5, priority: 'High', brd: 'IAM-003' },
      { summary: 'Implement configurable session timeout and concurrent session control', points: 2, priority: 'High', brd: 'IAM-005' },
      { summary: 'Implement password policy enforcement and optional breach detection integration', points: 2, priority: 'Medium', brd: 'NFR-Security' },
    ]
  },
  {
    ref: '007',
    summary: 'Notification Engine (Email, SMS)',
    description: 'Event-driven notification engine consuming Kafka domain events and dispatching multi-channel notifications using configurable bilingual templates.',
    phase: 1,
    stories: [
      { summary: 'Build Notification Service with Kafka consumer for all domain event topics', points: 3, priority: 'Highest', brd: 'NTF-001' },
      { summary: 'Implement Email notification channel with configurable SMTP/API adapter', points: 5, priority: 'Highest', brd: 'NTF-002' },
      { summary: 'Implement SMS notification channel with pluggable provider adapter pattern', points: 5, priority: 'Highest', brd: 'NTF-002' },
      { summary: 'Implement notification template management API with EN/AR bilingual support', points: 3, priority: 'High', brd: 'NTF-003' },
      { summary: 'Implement notification delivery log with retry mechanism (3 attempts + DLQ)', points: 3, priority: 'High', brd: 'NTF-002' },
      { summary: 'Build notification preference management for applicant channel selection', points: 2, priority: 'Medium', brd: 'NTF-002' },
      { summary: 'Implement WhatsApp Business API adapter for applicant notifications (Phase 2)', points: 5, priority: 'Low', brd: 'NTF-002' },
    ]
  },
  {
    ref: '008',
    summary: 'Payment Integration (Noqodi)',
    description: 'Payment service integrating Noqodi gateway for fee collection, using the pluggable adapter pattern for provider independence, with reconciliation reporting.',
    phase: 1,
    stories: [
      { summary: 'Build Payment Service with Noqodi adapter implementing PaymentGatewayAdapter interface', points: 8, priority: 'Highest', brd: 'PAY-001' },
      { summary: 'Implement payment initiation API — generate Noqodi redirect/hosted payment URL', points: 5, priority: 'Highest', brd: 'PAY-001' },
      { summary: 'Implement payment callback webhook handler with status update and verification', points: 5, priority: 'Highest', brd: 'PAY-002' },
      { summary: 'Publish payment confirmed/failed events to Kafka to trigger workflow transitions', points: 3, priority: 'Highest', brd: 'PAY-002' },
      { summary: 'Implement daily and monthly reconciliation report generation (CSV/PDF export)', points: 3, priority: 'High', brd: 'PAY-003' },
      { summary: 'Build payment history and receipt download view in citizen portal', points: 3, priority: 'High', brd: 'PAY-001' },
      { summary: 'Implement payment retry flow for failed transactions with applicant notification', points: 3, priority: 'Medium', brd: 'PAY-002' },
    ]
  },
  {
    ref: '009',
    summary: 'Audit Trail & Compliance Logging',
    description: 'Immutable audit log service providing tamper-evident, searchable records of all user actions and configuration changes with 7-year retention.',
    phase: 1,
    stories: [
      { summary: 'Build Audit Service as append-only Kafka consumer writing to Elasticsearch', points: 5, priority: 'Highest', brd: 'IAM-004' },
      { summary: 'Implement SHA-256 hash chaining for tamper-evident audit log integrity', points: 3, priority: 'High', brd: 'IAM-004' },
      { summary: 'Implement before/after snapshot capture for all configuration change events', points: 5, priority: 'High', brd: 'IAM-004' },
      { summary: 'Build audit log search and filter API (by user, date range, action, resource)', points: 3, priority: 'High', brd: 'IAM-006' },
      { summary: 'Build compliance export API — downloadable audit report in CSV and PDF format', points: 3, priority: 'High', brd: 'IAM-006' },
      { summary: 'Implement 7-year retention policy with automated cold storage tier migration', points: 2, priority: 'Medium', brd: 'NFR-Auditability' },
    ]
  },
  {
    ref: '010',
    summary: 'File Management, Upload & OCR',
    description: 'Document upload service with format/size validation, virus scanning, OCR validation, and MinIO object storage integration.',
    phase: 1,
    stories: [
      { summary: 'Build File Service with MinIO object storage adapter (S3-compatible)', points: 5, priority: 'Highest', brd: 'WLS-007' },
      { summary: 'Implement document upload API with format and size validation per DocumentDefinition', points: 3, priority: 'Highest', brd: 'WLS-007' },
      { summary: 'Integrate ClamAV virus scanner — synchronous scan on every document upload', points: 3, priority: 'High', brd: 'NFR-Security' },
      { summary: 'Implement OCR adapter for document integrity validation with async processing', points: 5, priority: 'High', brd: 'WLS-008' },
      { summary: 'Implement async OCR processing flow with SCANNING status and completion event', points: 3, priority: 'High', brd: 'WLS-008' },
      { summary: 'Build document viewer Angular component (PDF preview, image preview)', points: 3, priority: 'Medium', brd: 'WLS-007' },
    ]
  },
  {
    ref: '011',
    summary: 'AI Prompt Library & Code Scaffolding',
    description: 'Curated AI prompt template library and CLI tool for generating production-ready backend and frontend code artifacts, test cases, and BPMN definitions.',
    phase: 1,
    stories: [
      { summary: 'Define and document all prompt templates (DDD service, Angular, test, BPMN, migration)', points: 5, priority: 'High', brd: 'Platform-AI' },
      { summary: 'Build AI Scaffold CLI tool (eservices-scaffold) with prompt orchestration engine', points: 5, priority: 'High', brd: 'Platform-AI' },
      { summary: 'Implement backend DDD service generation prompt with entity description input', points: 3, priority: 'Medium', brd: 'Platform-AI' },
      { summary: 'Implement Angular feature module generation prompt with metadata input', points: 3, priority: 'Medium', brd: 'Platform-AI' },
      { summary: 'Implement test case generation prompt (unit, integration, and UAT scripts)', points: 3, priority: 'Medium', brd: 'Platform-AI' },
    ]
  },
  {
    ref: '012',
    summary: 'Observability, DevOps & Infrastructure',
    description: 'Full observability stack (ELK, Prometheus, Grafana, Jaeger), HA infrastructure configuration for all stateful services, and production deployment tooling.',
    phase: 1,
    stories: [
      { summary: 'Deploy ELK stack (Elasticsearch, Logstash, Kibana) on dedicated ops node', points: 5, priority: 'High', brd: 'NFR-Observability' },
      { summary: 'Configure Log4j2 structured JSON logging with traceId/spanId across all services', points: 3, priority: 'High', brd: 'NFR-Observability' },
      { summary: 'Deploy Prometheus and configure Spring Boot Actuator scrape targets', points: 3, priority: 'High', brd: 'NFR-Observability' },
      { summary: 'Build Grafana dashboards (service health, SLA, JVM, Kafka lag, DB pool)', points: 5, priority: 'High', brd: 'NFR-Observability' },
      { summary: 'Deploy Jaeger and configure OpenTelemetry Java Agent on all services', points: 3, priority: 'High', brd: 'NFR-Observability' },
      { summary: 'Configure Prometheus Alertmanager with all critical/high alert rules', points: 3, priority: 'High', brd: 'NFR-Observability' },
      { summary: 'Configure PostgreSQL streaming replication with Patroni automatic failover', points: 5, priority: 'High', brd: 'NFR-Availability' },
      { summary: 'Configure Kafka 3-node cluster with replication factor 3 and ISR=2', points: 5, priority: 'High', brd: 'NFR-Availability' },
      { summary: 'Configure Redis Sentinel 3-node cluster for session HA', points: 3, priority: 'High', brd: 'NFR-Availability' },
      { summary: 'Configure HAProxy active/passive load balancer with Keepalived VIP failover', points: 3, priority: 'High', brd: 'NFR-Availability' },
    ]
  },
  {
    ref: '013',
    summary: 'Frontend Angular Workspace & SDUI Client',
    description: 'Complete Angular monorepo with shared UI library, full RTL/BiDi localisation, three application frontends, and WCAG 2.1 AA accessibility compliance.',
    phase: 1,
    stories: [
      { summary: 'Configure Angular workspace with NX or multi-project structure and shared libs', points: 3, priority: 'Highest', brd: 'Platform-Frontend' },
      { summary: 'Build shared UI component library with Angular Material (fully RTL-aware)', points: 5, priority: 'Highest', brd: 'NFR-Localization' },
      { summary: 'Implement runtime EN/AR language switcher with BiDi CSS logical properties', points: 5, priority: 'Highest', brd: 'NFR-Localization' },
      { summary: 'Implement Angular core library — auth interceptors, API client, NgRx store', points: 5, priority: 'Highest', brd: 'Platform-Frontend' },
      { summary: 'Build citizen portal — home, SDUI application form, status tracking, payment screens', points: 8, priority: 'Highest', brd: 'CM-001' },
      { summary: 'Build admin studio — service config, preview panel, user management, audit view', points: 8, priority: 'High', brd: 'WLS-001' },
      { summary: 'Build officer dashboard — case queue, case detail, task actions, SLA indicators', points: 8, priority: 'High', brd: 'CM-001' },
      { summary: 'Implement WCAG 2.1 Level AA accessibility across all shared and feature components', points: 5, priority: 'High', brd: 'NFR-Accessibility' },
      { summary: 'Implement responsive design for desktop, tablet, and mobile breakpoints', points: 3, priority: 'Medium', brd: 'NFR-Accessibility' },
    ]
  },
  {
    ref: '014',
    summary: 'Testing Strategy, QA & Automation',
    description: 'Comprehensive automated test framework including Testcontainers integration tests, Spring Cloud Contract tests, Cypress E2E tests, Gatling performance tests, and security scanning.',
    phase: 1,
    stories: [
      { summary: 'Define and document overall test strategy (unit, integration, E2E, performance, security)', points: 3, priority: 'Highest', brd: 'NFR-Maintainability' },
      { summary: 'Set up Testcontainers-based integration test framework with reusable base class', points: 5, priority: 'Highest', brd: 'NFR-Maintainability' },
      { summary: 'Write Spring Cloud Contract tests for all inter-service API contracts', points: 8, priority: 'High', brd: 'NFR-Maintainability' },
      { summary: 'Set up Cypress E2E test framework with Page Object Model and custom commands', points: 3, priority: 'High', brd: 'NFR-Maintainability' },
      { summary: 'Write E2E test suites for critical citizen journeys (submit, pay, track application)', points: 5, priority: 'High', brd: 'CM-001,PAY-001' },
      { summary: 'Write E2E test suites for admin configuration journeys in White Label Studio', points: 5, priority: 'High', brd: 'WLS-001' },
      { summary: 'Set up Gatling performance tests with 1000 concurrent user baseline scenarios', points: 5, priority: 'High', brd: 'NFR-Performance' },
      { summary: 'Configure OWASP ZAP automated security scan in staging CI/CD pipeline', points: 3, priority: 'High', brd: 'NFR-Security' },
      { summary: 'Write UAT test scripts for all Phase 1 user stories', points: 5, priority: 'High', brd: 'NFR-Maintainability' },
      { summary: 'Define and implement test data management strategy with seeding scripts', points: 3, priority: 'Medium', brd: 'NFR-Maintainability' },
    ]
  },
];

// ─── Creation Logic ────────────────────────────────────────────────────────
async function createEpic(epic) {
  console.log(`\n📦 Creating Epic ${epic.ref}: ${epic.summary}`);
  
  const result = await jiraRequest('POST', '/issue', {
    fields: {
      project: { key: CONFIG.projectKey },
      issuetype: { name: 'Epic' },
      summary: epic.summary,
      description: {
        type: 'doc',
        version: 1,
        content: [{ type: 'paragraph', content: [{ type: 'text', text: epic.description }] }]
      },
      labels: [`phase-${epic.phase}`, 'epic'],
    }
  });
  
  console.log(`  ✅ Epic created: ${result.key}`);
  return result.key;
}

async function createStory(story, epicKey, epicRef) {
  const issueType = story.type || 'Story';
  console.log(`  📝 Creating ${issueType}: ${story.summary.substring(0, 60)}...`);
  
  const description = `h2. User Story
As a platform team member, I want to ${story.summary.toLowerCase()} so that the platform meets the defined requirements.

h2. BRD Reference
${story.brd}

h2. Acceptance Criteria
Given the development environment is set up
When this story is implemented following the Definition of Done
Then all acceptance criteria defined in the BRD requirement ${story.brd} are verifiable

h2. Definition of Done
* Code reviewed and approved (min 1 peer)
* Unit tests written (coverage ≥ 80%)
* Integration tests passing
* SonarQube quality gate passed
* API documentation updated (if applicable)
* Jira story updated to Done with implementation notes
* LLD updated in wiki if architecture changed

h2. Technical Notes
Refer to: docs/lld/ for detailed service design. Epic: MESP-EPIC-${epicRef}`;

  const result = await jiraRequest('POST', '/issue', {
    fields: {
      project: { key: CONFIG.projectKey },
      issuetype: { name: issueType },
      summary: story.summary,
      description: {
        type: 'doc',
        version: 1,
        content: [{ type: 'paragraph', content: [{ type: 'text', text: description }] }]
      },
      priority: { name: story.priority },
      labels: [`epic-${epicRef}`, `brd-${story.brd.split(',')[0]}`, 'phase-1'],
      // story_points: story.points,  // Custom field — adjust field ID for your Jira instance
      // epic_link: epicKey,          // Custom field — adjust for your Jira instance
    }
  });
  
  // Link story to epic
  if (epicKey && !CONFIG.dryRun) {
    await jiraRequest('POST', '/issueLink', {
      type: { name: 'Epic-Story' },
      inwardIssue: { key: result.key },
      outwardIssue: { key: epicKey },
    }).catch(() => {
      // Epic link method varies by Jira version — log and continue
      console.log(`    ⚠️  Epic link skipped — may need manual linking for ${result.key}`);
    });
  }
  
  console.log(`    ✅ ${result.key}: ${story.summary.substring(0, 50)}...`);
  return result.key;
}

async function main() {
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║  MESP Jira Story Creator                             ║');
  console.log(`║  Project: ${CONFIG.projectKey.padEnd(10)} Mode: ${CONFIG.dryRun ? 'DRY RUN' : 'LIVE CREATE'}         ║`);
  console.log('╚══════════════════════════════════════════════════════╝');
  
  const targetEpics = CONFIG.onlyEpic 
    ? EPICS.filter(e => e.ref === CONFIG.onlyEpic.padStart(3, '0'))
    : EPICS;
  
  const results = { epics: 0, stories: 0, errors: [] };
  
  for (const epic of targetEpics) {
    try {
      const epicKey = await createEpic(epic);
      results.epics++;
      
      for (const story of epic.stories) {
        try {
          await createStory(story, epicKey, epic.ref);
          results.stories++;
          // Rate limiting — be kind to Jira API
          await new Promise(r => setTimeout(r, 200));
        } catch (err) {
          console.error(`    ❌ Failed to create story: ${story.summary.substring(0, 50)}`);
          console.error(`       Error: ${err.message}`);
          results.errors.push({ type: 'story', summary: story.summary, error: err.message });
        }
      }
    } catch (err) {
      console.error(`  ❌ Failed to create epic: ${epic.summary}`);
      results.errors.push({ type: 'epic', summary: epic.summary, error: err.message });
    }
  }
  
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║  SUMMARY                                             ║');
  console.log(`║  Epics created:   ${String(results.epics).padEnd(34)}║`);
  console.log(`║  Stories created: ${String(results.stories).padEnd(34)}║`);
  console.log(`║  Errors:          ${String(results.errors.length).padEnd(34)}║`);
  console.log('╚══════════════════════════════════════════════════════╝');
  
  if (results.errors.length > 0) {
    console.log('\n❌ Errors encountered:');
    results.errors.forEach(e => console.log(`  - [${e.type}] ${e.summary}: ${e.error}`));
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
