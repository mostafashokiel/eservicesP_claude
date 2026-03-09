# Metadata-Driven eServices Platform — Claude Code Master Orchestration File

## Project Identity
- **Project Name:** Metadata-Driven eServices Platform
- **Project Key (Jira):** MESP
- **Version:** 1.0
- **Methodology:** Scrum (2-week sprints)
- **Deployment Model:** On-Premise, Kubernetes
- **Repositories:** monorepo with `backend/`, `frontend/`, `infra/`, `docs/`

## How Claude Code Uses This File
This is the master coordination file. Claude Code agents read this file first on every session to understand:
1. The project structure and naming conventions
2. Which role-specific CLAUDE.md to load for the current task
3. Where Jira, Confluence/Wiki, and Git artifacts live
4. The current sprint context

## Role Agent Files
Load the appropriate agent file before executing any role-specific task:

| Role | Agent File | Primary Responsibilities |
|------|-----------|--------------------------|
| Architect | `agents/ARCHITECT.md` | HLD, LLD, ADRs, technical decisions, code review standards |
| Product Manager | `agents/PRODUCT_MANAGER.md` | Jira epic/story creation, acceptance criteria, backlog grooming |
| Scrum Master | `agents/SCRUM_MASTER.md` | Sprint planning, Jira board management, daily standups, retrospectives |
| Backend Developer | `agents/BACKEND_DEV.md` | Spring Boot services, DDD patterns, API implementation, tests |
| Frontend Developer | `agents/FRONTEND_DEV.md` | Angular workspace, SDUI components, i18n, accessibility |
| QA Engineer | `agents/QA_ENGINEER.md` | Test strategy, manual test cases, defect management in Jira |
| Automation Engineer | `agents/AUTOMATION_ENGINEER.md` | Testcontainers, Gatling, Cypress, CI pipeline test integration |

## Project Structure
```
eservices-platform/
├── CLAUDE.md                          ← This file (always read first)
├── agents/                            ← Role-specific Claude Code instructions
├── backend/
│   ├── services/
│   │   ├── api-gateway/
│   │   ├── auth-service/
│   │   ├── sdui-engine/
│   │   ├── metadata-service/
│   │   ├── case-service/
│   │   ├── workflow-engine/
│   │   ├── notification-service/
│   │   ├── payment-service/
│   │   ├── iam-service/
│   │   ├── audit-service/
│   │   ├── file-service/
│   │   └── ai-scaffold-service/
│   └── shared/
│       ├── common-domain/
│       ├── event-contracts/
│       └── test-support/
├── frontend/
│   ├── apps/
│   │   ├── citizen-portal/
│   │   ├── admin-studio/
│   │   └── officer-dashboard/
│   └── libs/
│       ├── sdui/
│       ├── core/
│       ├── ui-components/
│       ├── feature-case/
│       ├── feature-payments/
│       └── i18n/
├── infra/
│   ├── helm/
│   ├── k8s/
│   ├── docker/
│   └── ci-cd/
└── docs/
    ├── hld/
    ├── lld/
    ├── adr/
    └── api/
```

## Jira Configuration
- **Base URL:** Set in environment: `JIRA_BASE_URL`
- **Project Key:** `MESP`
- **Issue Types:** Epic, Story, Task, Sub-task, Bug, Spike
- **Custom Fields:** Story Points (field: `story_points`), Sprint (field: `sprint`), Team (field: `team`)
- **Workflow States:** `To Do` → `In Progress` → `In Review` → `Done`
- **Sprint Board:** MESP Scrum Board

## Epic Structure
```
MESP-EPIC-001  Foundation & Infrastructure
MESP-EPIC-002  Metadata Engine & SDUI
MESP-EPIC-003  White Label Studio
MESP-EPIC-004  Case Management
MESP-EPIC-005  Workflow Engine
MESP-EPIC-006  Identity & Access Management
MESP-EPIC-007  Notification Engine
MESP-EPIC-008  Payment Integration (Noqodi)
MESP-EPIC-009  Audit & Compliance
MESP-EPIC-010  File Management & OCR
MESP-EPIC-011  AI Prompt Library & Scaffolding
MESP-EPIC-012  Observability & DevOps
MESP-EPIC-013  Frontend Angular Workspace
MESP-EPIC-014  Testing & Quality
```

## Sprint Schedule
| Sprint | Dates | Theme |
|--------|-------|-------|
| Sprint 1 | Week 1-2 | Foundation: Project setup, CI/CD, Auth baseline |
| Sprint 2 | Week 3-4 | Metadata Engine core + SDUI renderer |
| Sprint 3 | Week 5-6 | White Label Studio — fields, rules |
| Sprint 4 | Week 7-8 | Case Management + basic workflow |
| Sprint 5 | Week 9-10 | Notifications + Payment integration |
| Sprint 6 | Week 11-12 | IAM hardening + Audit trail |
| Sprint 7 | Week 13-14 | Frontend polish + integration tests |
| Sprint 8 | Week 15-16 | Phase 1 MVP hardening + UAT |

## Naming Conventions
- **Branches:** `feature/MESP-{id}-short-description`, `bugfix/MESP-{id}-short-description`
- **Commits:** `[MESP-{id}] <type>: description` (type: feat/fix/test/docs/chore/refactor)
- **Java packages:** `com.eservices.{domain}.{layer}` (e.g., `com.eservices.case.domain`)
- **Angular modules:** `@eservices/{lib-name}` (e.g., `@eservices/sdui`)
- **Kafka topics:** `{domain}.{entity}.{event}` (e.g., `case.application.status_changed`)
- **DB schemas:** `schema_{domain}` (e.g., `schema_case`)

## Definition of Done (DoD)
- [ ] Code reviewed and approved by at least 1 peer
- [ ] Unit tests written (coverage ≥ 80%)
- [ ] Integration tests passing
- [ ] SonarQube quality gate passed (no critical issues)
- [ ] OWASP dependency check passed
- [ ] API documentation updated (OpenAPI spec)
- [ ] Jira story updated to Done with implementation notes
- [ ] Wiki LLD page updated if architecture changed
- [ ] No secrets committed to Git

## Key Contacts & Roles
- **Product Owner:** Drives backlog, accepts stories
- **Scrum Master:** Facilitates ceremonies, removes blockers
- **Tech Lead / Architect:** Final say on technical decisions, ADRs
- **QA Lead:** Owns test strategy and sign-off

## Environment Variables Required
```bash
JIRA_BASE_URL=https://mostafashokiel.atlassian.net
JIRA_API_TOKEN=<your-jira-api-token>
JIRA_USER_EMAIL=mostafa.shokiel@gmail.com
CONFLUENCE_SPACE_KEY=MESP
GITHUB_TOKEN=<your-github-token>
REPO_BASE=https://github.com/mostafashokiel/eservicesP_claude
```
