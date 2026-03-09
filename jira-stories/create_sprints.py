#!/usr/bin/env python3
import os
"""
Creates all 8 sprints for MESP project and assigns stories to each sprint.
Sprint dates start Monday 2026-03-09 (2-week cadence).
Based on agents/SCRUM_MASTER.md sprint planning.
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

# ---------------------------------------------------------------------------
# Sprint definitions — aligned with SCRUM_MASTER.md
# Dates: Sprint 1 starts Mon 2026-03-09, each sprint = 2 weeks
# ---------------------------------------------------------------------------
SPRINTS = [
    {
        "name": "Sprint 1 — Foundation",
        "startDate": "2026-03-09",
        "endDate":   "2026-03-20",
        "goal": "Project skeleton, CI/CD pipeline, and security baseline operational. "
                "All teams can commit, build, and deploy to the dev environment by end of sprint.",
        # EPIC-001 (all 13 stories) + Keycloak deployment from EPIC-006
        "issues": [
            "MESP-187",  # Set up monorepo
            "MESP-188",  # Java Spring Boot DDD template
            "MESP-189",  # Angular workspace (3 app shells)
            "MESP-190",  # GitHub branch protection + PR templates
            "MESP-191",  # Docker base images
            "MESP-192",  # Helm chart templates
            "MESP-193",  # CI/CD pipeline 3 environments
            "MESP-194",  # SonarQube quality gate
            "MESP-195",  # OWASP dependency check
            "MESP-196",  # HashiCorp Vault
            "MESP-197",  # Flyway migration baseline
            "MESP-198",  # K8s namespace + RBAC
            "MESP-199",  # SPIKE: K8s distribution evaluation
            "MESP-242",  # Deploy and configure Keycloak on-premise
        ],
    },
    {
        "name": "Sprint 2 — Metadata Engine & SDUI",
        "startDate": "2026-03-23",
        "endDate":   "2026-04-03",
        "goal": "Metadata API is operational and the SDUI engine can render any "
                "metadata-defined form in both English and Arabic without frontend redeployment.",
        # EPIC-002 core stories (10 of 13) + Angular core lib from EPIC-013
        "issues": [
            "MESP-200",  # MetadataService domain model + ServiceDefinition aggregate
            "MESP-201",  # CRUD APIs for ServiceDefinition, FieldDefinition, ConditionRule
            "MESP-202",  # CRUD APIs for ValidationRule, DocumentDefinition, FeeDefinition
            "MESP-204",  # SDUI Engine — ComponentDescriptor resolver
            "MESP-205",  # Conditional field logic processor
            "MESP-206",  # Localisation resolver EN/AR
            "MESP-207",  # SDUI Angular renderer + dynamic component factory
            "MESP-208",  # All SDUI component types
            "MESP-210",  # Redis caching for SDUI descriptors
            "MESP-212",  # SPIKE: SDUI performance benchmark
            "MESP-292",  # Configure Angular NX workspace
            "MESP-293",  # Shared UI component library (Angular Material RTL)
            "MESP-295",  # Angular core library — auth interceptors, NgRx store
        ],
    },
    {
        "name": "Sprint 3 — White Label Studio",
        "startDate": "2026-04-06",
        "endDate":   "2026-04-17",
        "goal": "An admin can configure a complete service (fields, rules, docs, fees), "
                "preview it live in EN/AR, and publish a versioned configuration.",
        # Remaining EPIC-002 + all EPIC-003
        "issues": [
            "MESP-203",  # CRUD APIs for WorkflowDefinition and NotificationTemplate metadata
            "MESP-209",  # Metadata versioning and rollback capability
            "MESP-211",  # Real-time preview API
            "MESP-213",  # Admin Studio Angular app shell + auth guard
            "MESP-214",  # Field Configuration UI — drag-and-drop
            "MESP-215",  # Conditional Rule builder UI
            "MESP-216",  # Validation Rule config UI
            "MESP-217",  # Document Requirement config UI
            "MESP-218",  # Fee Structure config UI
            "MESP-219",  # Add-on Services linking UI
            "MESP-220",  # Real-time preview panel (citizen + admin side-by-side)
            "MESP-221",  # Configuration versioning UI with diff + rollback
            "MESP-222",  # Dual-approval workflow for fee configuration
            "MESP-294",  # Runtime EN/AR language switcher with BiDi CSS
        ],
    },
    {
        "name": "Sprint 4 — Case Management",
        "startDate": "2026-04-20",
        "endDate":   "2026-05-01",
        "goal": "End-to-end application submission, officer review, and citizen tracking "
                "flow working with full state machine and Kafka event publishing.",
        # All EPIC-004 stories
        "issues": [
            "MESP-223",  # Case aggregate root + state machine
            "MESP-224",  # Case submission API with metadata-driven validation
            "MESP-225",  # Case status transition APIs + Kafka events
            "MESP-226",  # CQRS read model for case dashboard
            "MESP-227",  # Officer Dashboard case list + SLA indicators
            "MESP-228",  # Case detail view with timeline
            "MESP-229",  # Additional Info Request flow
            "MESP-230",  # Bulk case actions
            "MESP-231",  # Case search API
            "MESP-232",  # Citizen portal case tracking page
        ],
    },
    {
        "name": "Sprint 5 — Notifications & Payments",
        "startDate": "2026-05-04",
        "endDate":   "2026-05-15",
        "goal": "Applicants receive automated notifications on all status changes "
                "and can successfully pay service fees via the Noqodi payment gateway.",
        # All EPIC-007 + all EPIC-008
        "issues": [
            "MESP-250",  # Notification Service Kafka consumer
            "MESP-251",  # Email notification channel
            "MESP-252",  # SMS notification channel
            "MESP-253",  # Notification template management API
            "MESP-254",  # Notification delivery log + retry + DLQ
            "MESP-255",  # Notification preference management
            "MESP-256",  # WhatsApp adapter (Phase 2 stub)
            "MESP-257",  # Payment Service + Noqodi adapter
            "MESP-258",  # Payment initiation API
            "MESP-259",  # Payment callback webhook handler
            "MESP-260",  # Payment Kafka event → workflow trigger
            "MESP-261",  # Reconciliation report generation
            "MESP-262",  # Payment history + receipt view (citizen portal)
            "MESP-263",  # Payment retry flow
        ],
    },
    {
        "name": "Sprint 6 — IAM Hardening & Audit",
        "startDate": "2026-05-18",
        "endDate":   "2026-05-29",
        "goal": "Full RBAC is enforced platform-wide across all three apps; "
                "an immutable, hash-chained audit trail captures every system event.",
        # Remaining EPIC-006 + all EPIC-009
        "issues": [
            "MESP-243",  # OIDC SSO integration for all three Angular apps
            "MESP-244",  # MFA enforcement (TOTP) for ADMIN/OFFICER roles
            "MESP-245",  # IAM Service — RBAC permission store + enforcement API
            "MESP-246",  # API Gateway JWT validation + X-User header injection
            "MESP-247",  # User Management UI in Admin Studio
            "MESP-248",  # Session timeout + concurrent session control
            "MESP-249",  # Password policy + breach detection
            "MESP-264",  # Audit Service Kafka consumer → Elasticsearch
            "MESP-265",  # SHA-256 hash chaining
            "MESP-266",  # Before/after snapshot capture
            "MESP-267",  # Audit log search + filter API
            "MESP-268",  # Compliance export API (CSV/PDF)
            "MESP-269",  # 7-year retention policy + cold storage ILM
        ],
    },
    {
        "name": "Sprint 7 — Files, OCR & Integration Tests",
        "startDate": "2026-06-01",
        "endDate":   "2026-06-12",
        "goal": "Document upload, virus scanning, and OCR are fully operational; "
                "integration and E2E test suites are green for all critical citizen journeys.",
        # All EPIC-010 + EPIC-014 first half + EPIC-013 remaining + EPIC-011
        "issues": [
            "MESP-270",  # File Service + MinIO adapter
            "MESP-271",  # Document upload API with format/size validation
            "MESP-272",  # ClamAV virus scanner integration
            "MESP-273",  # OCR adapter for document integrity
            "MESP-274",  # Async OCR processing flow
            "MESP-275",  # Document viewer Angular component
            "MESP-296",  # Build citizen portal (full)
            "MESP-297",  # Build admin studio (full)
            "MESP-298",  # Build officer dashboard (full)
            "MESP-299",  # Responsive design
            "MESP-300",  # WCAG 2.1 AA accessibility
            "MESP-301",  # Define overall test strategy
            "MESP-302",  # Testcontainers integration test framework
            "MESP-303",  # Spring Cloud Contract tests
            "MESP-304",  # Cypress E2E framework setup
            "MESP-305",  # E2E citizen journeys (submit, pay, track)
        ],
    },
    {
        "name": "Sprint 8 — MVP Hardening & UAT",
        "startDate": "2026-06-15",
        "endDate":   "2026-06-26",
        "goal": "Phase 1 MVP is production-ready: all NFRs validated, Camunda workflow "
                "engine live, full observability stack deployed, and UAT signed off by stakeholders.",
        # EPIC-005 + EPIC-012 + EPIC-014 remainder + EPIC-011
        "issues": [
            "MESP-233",  # Integrate Camunda BPMN engine
            "MESP-234",  # BPMN process deployment API
            "MESP-235",  # User Task routing to role queues
            "MESP-236",  # Service Task execution via Kafka
            "MESP-237",  # Parallel Gateway support
            "MESP-238",  # SLA Timer Boundary Events
            "MESP-239",  # Process variable management
            "MESP-240",  # Workflow monitoring dashboard
            "MESP-241",  # SPIKE: Camunda 7 vs 8 evaluation
            "MESP-282",  # Deploy ELK stack
            "MESP-283",  # Log4j2 structured JSON logging
            "MESP-284",  # Deploy Prometheus + Actuator scrape targets
            "MESP-285",  # Grafana dashboards
            "MESP-286",  # Deploy Jaeger + OpenTelemetry Java Agent
            "MESP-287",  # Prometheus Alertmanager rules
            "MESP-288",  # HAProxy active/passive load balancer
            "MESP-289",  # PostgreSQL Patroni replication
            "MESP-290",  # Kafka 3-node cluster
            "MESP-291",  # Redis Sentinel 3-node cluster
            "MESP-276",  # Define AI prompt templates
            "MESP-277",  # Build eservices-scaffold CLI
            "MESP-278",  # Backend DDD service generation
            "MESP-279",  # Angular feature module generation
            "MESP-280",  # Test case generation prompt
            "MESP-281",  # Scaffold CLI + Admin Studio integration (Phase 2 stub)
            "MESP-306",  # E2E admin configuration journey tests
            "MESP-307",  # Gatling performance tests (1000 concurrent users)
            "MESP-308",  # OWASP ZAP security scan in staging pipeline
            "MESP-309",  # UAT test scripts for all Phase 1 stories
            "MESP-310",  # Test data management strategy
        ],
    },
]

# ---------------------------------------------------------------------------
# Step 1 — Get the MESP board ID
# ---------------------------------------------------------------------------
def get_board_id():
    url = f"{JIRA_BASE_URL}/rest/agile/1.0/board"
    resp = requests.get(url, auth=AUTH, headers=HEADERS,
                        params={"projectKeyOrId": PROJECT_KEY})
    if resp.status_code != 200:
        print(f"ERROR getting board: {resp.status_code} {resp.text[:300]}")
        sys.exit(1)
    boards = resp.json().get("values", [])
    if not boards:
        print("No board found for MESP.")
        sys.exit(1)
    # Accept any board type (scrum, kanban, simple/next-gen)
    board_id = boards[0]["id"]
    board_name = boards[0]["name"]
    board_type = boards[0]["type"]
    print(f"Board found: '{board_name}' (id={board_id}, type={board_type})")
    return board_id

# ---------------------------------------------------------------------------
# Step 2 — Create a sprint
# ---------------------------------------------------------------------------
def create_sprint(board_id, sprint_def):
    url = f"{JIRA_BASE_URL}/rest/agile/1.0/sprint"
    payload = {
        "name":          sprint_def["name"],
        "startDate":     f"{sprint_def['startDate']}T09:00:00.000+04:00",
        "endDate":       f"{sprint_def['endDate']}T18:00:00.000+04:00",
        "originBoardId": board_id,
        "goal":          sprint_def["goal"],
    }
    resp = requests.post(url, auth=AUTH, headers=HEADERS, data=json.dumps(payload))
    if resp.status_code not in (200, 201):
        print(f"  ERROR creating sprint '{sprint_def['name']}': {resp.status_code} {resp.text[:300]}")
        return None
    sprint_id = resp.json()["id"]
    print(f"  Created: '{sprint_def['name']}' (id={sprint_id})")
    return sprint_id

# ---------------------------------------------------------------------------
# Step 3 — Move issues into sprint (max 50 per call)
# ---------------------------------------------------------------------------
def assign_issues_to_sprint(sprint_id, issue_keys):
    url = f"{JIRA_BASE_URL}/rest/agile/1.0/sprint/{sprint_id}/issue"
    for i in range(0, len(issue_keys), 50):
        batch = issue_keys[i:i+50]
        payload = {"issues": batch}
        resp = requests.post(url, auth=AUTH, headers=HEADERS, data=json.dumps(payload))
        if resp.status_code not in (200, 201, 204):
            print(f"    WARN assigning issues: {resp.status_code} {resp.text[:200]}")
        else:
            print(f"    Assigned {len(batch)} issues: {batch[0]} … {batch[-1]}")

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main():
    print("=== MESP Sprint Setup ===\n")
    board_id = get_board_id()
    print()

    for i, sprint_def in enumerate(SPRINTS, 1):
        print(f"[{i}/8] {sprint_def['name']}")
        sprint_id = create_sprint(board_id, sprint_def)
        if sprint_id:
            assign_issues_to_sprint(sprint_id, sprint_def["issues"])
        print()

    print("=== Done. All 8 sprints created and stories assigned. ===")

if __name__ == "__main__":
    main()
