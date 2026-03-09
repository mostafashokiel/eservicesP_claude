# Metadata-Driven eServices Platform — Claude Code Project Package

## What's In This Package

This folder contains everything needed to execute the full eServices Platform project using **Claude Code** with role-specific agents. Connect it to Jira (Atlassian) and your Git repository and all agents can operate autonomously.

---

## Quick Start

### Step 1 — Set Environment Variables
```bash
export JIRA_BASE_URL=https://your-org.atlassian.net
export JIRA_API_TOKEN=your_api_token_here
export JIRA_USER_EMAIL=your@email.com
export JIRA_PROJECT_KEY=MESP
export JIRA_BOARD_ID=1         # Get from: GET /rest/agile/1.0/board
export CONFLUENCE_SPACE_KEY=MESP
```

### Step 2 — Create All Jira Epics & Stories
```bash
# Preview first (no changes)
node jira-stories/create-jira-stories.js --dry-run

# Create everything
node jira-stories/create-jira-stories.js

# Create only one epic (e.g. Epic 002)
node jira-stories/create-jira-stories.js --epic 002
```

### Step 3 — Start Sprint 1
```bash
node jira-stories/sprint-manager.js create-sprint --sprint 1
```

### Step 4 — Load the Right Agent in Claude Code
Tell Claude Code which role to assume before each task:
```
"Load agents/BACKEND_DEV.md and implement MESP-42"
"Load agents/SCRUM_MASTER.md and run the Sprint 2 planning"
"Load agents/ARCHITECT.md and create the HLD for Case Management"
```

---

## File Structure

```
eservices-project/
├── CLAUDE.md                          ← Master orchestration file (ALWAYS read first)
├── README.md                          ← This file
│
├── agents/                            ← Role-specific Claude Code instruction files
│   ├── ARCHITECT.md                   ← HLD/LLD/ADR creation, code review standards
│   ├── PRODUCT_MANAGER.md             ← Jira story creation, acceptance criteria, backlog
│   ├── SCRUM_MASTER.md                ← Sprint planning, standups, retrospectives
│   ├── BACKEND_DEV.md                 ← Java Spring Boot DDD implementation standards
│   ├── FRONTEND_DEV.md                ← Angular SDUI, RTL, accessibility standards
│   ├── QA_ENGINEER.md                 ← Manual test cases, defect management, UAT
│   └── AUTOMATION_ENGINEER.md         ← Cypress, Gatling, ZAP, Testcontainers
│
├── jira-stories/
│   ├── create-jira-stories.js         ← Bulk create all 100+ stories in Jira
│   └── sprint-manager.js             ← Sprint lifecycle management (start/update/complete)
│
└── wiki/
    ├── hld/
    │   └── _TEMPLATE.md               ← HLD document template for all domains
    └── lld/
        └── _TEMPLATE.md               ← LLD document template for all services
```

---

## Agent Responsibilities Summary

| Agent | When to Load | Key Outputs |
|-------|-------------|-------------|
| **ARCHITECT** | Designing new domains, reviewing PRs, writing HLD/LLD/ADR | `docs/hld/*.md`, `docs/lld/*.md`, `docs/adr/*.md` |
| **PRODUCT_MANAGER** | Creating/refining stories, grooming backlog, accepting stories | Jira Epics, Stories, Acceptance Criteria |
| **SCRUM_MASTER** | Sprint planning, daily standups, retrospectives, blockers | Sprint in Jira, standup comments, velocity reports |
| **BACKEND_DEV** | Implementing Spring Boot services, writing tests | Java code, unit tests, integration tests, Jira updates |
| **FRONTEND_DEV** | Building Angular components, SDUI, i18n | TypeScript/HTML/SCSS, Jasmine tests, Jira updates |
| **QA_ENGINEER** | Writing test cases, executing UAT, logging defects | Jira test sub-tasks, bug reports, UAT sign-off |
| **AUTOMATION_ENGINEER** | Building test frameworks, performance tests, security scans | Cypress specs, Gatling simulations, ZAP config, CI config |

---

## Sprint Schedule Summary

| Sprint | Dates | Theme | Capacity |
|--------|-------|-------|---------|
| 1 | Apr 7–18 | Foundation & CI/CD | 46 pts |
| 2 | Apr 21 – May 2 | Metadata Engine & SDUI | 50 pts |
| 3 | May 5–16 | White Label Studio | 45 pts |
| 4 | May 19–30 | Case Management | 44 pts |
| 5 | Jun 2–13 | Notifications & Payments | 43 pts |
| 6 | Jun 16–27 | IAM & Audit | 41 pts |
| 7 | Jun 30 – Jul 11 | Files & Integration Tests | 43 pts |
| 8 | Jul 14–25 | MVP Hardening & UAT | 47 pts |

---

## Jira Commands Reference

```bash
# Sprint management
node sprint-manager.js create-sprint --sprint 1
node sprint-manager.js standup --sprint 1
node sprint-manager.js sprint-report --sprint 1

# Story lifecycle
node sprint-manager.js start-story --issue MESP-42 --assignee dev@company.com --branch feature/MESP-42-case-api
node sprint-manager.js complete-story --issue MESP-42 --pr https://github.com/.../pull/15 --coverage 87
node sprint-manager.js done-story --issue MESP-42
node sprint-manager.js log-blocker --issue MESP-42 --reason "Keycloak env not provisioned" --owner ops@company.com
```

---

## Wiki Page Creation Workflow

When the ARCHITECT agent creates HLD/LLD documentation:
1. Copy `wiki/hld/_TEMPLATE.md` → `docs/hld/HLD-{Domain}-v1.md`
2. Fill in all sections using the SAD as reference
3. Commit to `docs/` branch
4. If using Confluence: post as a Confluence page in the MESP space
5. Update the Jira story with the wiki link

---

## Connecting Jira (Atlassian MCP)
To enable Claude to interact with Jira directly (creating stories, updating statuses):
1. In Claude.ai → Settings → Connectors → Connect **Atlassian**
2. Authorize with your Atlassian account
3. Claude Code can then use the Jira MCP tools directly without running scripts

---

## Definition of Done (Quick Reference)
- [ ] Code reviewed (1+ peer approval)
- [ ] Unit test coverage ≥ 80%
- [ ] Integration tests passing in CI
- [ ] SonarQube quality gate passed (no critical issues)
- [ ] OWASP dependency check passed
- [ ] API docs updated (OpenAPI spec if applicable)
- [ ] Jira story updated to Done with implementation summary
- [ ] Wiki LLD updated if architecture changed
- [ ] No secrets in Git
