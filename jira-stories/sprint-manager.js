#!/usr/bin/env node
/**
 * MESP Sprint Execution Manager
 * ==============================
 * Used by Claude Code agents to manage sprint lifecycle in Jira:
 * - Create sprints
 * - Move stories into sprints
 * - Update story status
 * - Add comments / implementation notes
 * - Log blockers
 * - Generate standup reports
 *
 * Usage:
 *   node sprint-manager.js create-sprint --sprint 1
 *   node sprint-manager.js start-story --issue MESP-42 --assignee john@example.com
 *   node sprint-manager.js complete-story --issue MESP-42 --pr "https://github.com/..." --coverage 85
 *   node sprint-manager.js log-blocker --issue MESP-42 --reason "Waiting for Keycloak env"
 *   node sprint-manager.js standup --sprint 1
 *   node sprint-manager.js sprint-report --sprint 1
 */

const https = require('https');
const { URL } = require('url');

const CONFIG = {
  baseUrl: process.env.JIRA_BASE_URL,
  token: process.env.JIRA_API_TOKEN,
  email: process.env.JIRA_USER_EMAIL,
  projectKey: process.env.JIRA_PROJECT_KEY || 'MESP',
  boardId: process.env.JIRA_BOARD_ID,    // Get from: /rest/agile/1.0/board
};

// ─── Jira API Helper ───────────────────────────────────────────────────────
async function jiraRequest(method, path, body = null, apiVersion = '3') {
  return new Promise((resolve, reject) => {
    const basePath = apiVersion === 'agile' 
      ? `${CONFIG.baseUrl}/rest/agile/1.0`
      : `${CONFIG.baseUrl}/rest/api/3`;
    
    const url = new URL(`${basePath}${path}`);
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
          reject(new Error(`Jira Error ${res.statusCode}: ${data}`));
        }
      });
    });
    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

// ─── Sprint Definitions ────────────────────────────────────────────────────
const SPRINT_DEFINITIONS = {
  1: {
    name: 'Sprint 1 — Foundation',
    goal: 'Project skeleton, CI/CD pipeline, and security baseline operational. All developers can commit, build, and deploy to dev environment by end of sprint.',
    startDate: '2026-04-07',
    endDate: '2026-04-18',
    capacity: 46
  },
  2: {
    name: 'Sprint 2 — Metadata Engine & SDUI',
    goal: 'Metadata API operational; SDUI engine renders a sample form from DB-stored metadata in both English and Arabic.',
    startDate: '2026-04-21',
    endDate: '2026-05-02',
    capacity: 50
  },
  3: {
    name: 'Sprint 3 — White Label Studio',
    goal: 'Admin can configure a complete service (fields, rules, docs, fees) and preview it live without developer involvement.',
    startDate: '2026-05-05',
    endDate: '2026-05-16',
    capacity: 45
  },
  4: {
    name: 'Sprint 4 — Case Management',
    goal: 'End-to-end application submission and officer review flow working in staging environment.',
    startDate: '2026-05-19',
    endDate: '2026-05-30',
    capacity: 44
  },
  5: {
    name: 'Sprint 5 — Notifications & Payments',
    goal: 'Applicants receive notifications on case status changes and can pay fees via Noqodi in staging.',
    startDate: '2026-06-02',
    endDate: '2026-06-13',
    capacity: 43
  },
  6: {
    name: 'Sprint 6 — IAM Hardening & Audit',
    goal: 'Full RBAC enforced platform-wide; immutable audit trail capturing all events with tamper-evident logging.',
    startDate: '2026-06-16',
    endDate: '2026-06-27',
    capacity: 41
  },
  7: {
    name: 'Sprint 7 — File Management & Integration Tests',
    goal: 'Document upload, OCR, and virus scan operational; full integration test suite passing in CI.',
    startDate: '2026-06-30',
    endDate: '2026-07-11',
    capacity: 43
  },
  8: {
    name: 'Sprint 8 — MVP Hardening & UAT',
    goal: 'Phase 1 MVP production-ready: all NFRs validated, UAT signed off, deployment runbook complete.',
    startDate: '2026-07-14',
    endDate: '2026-07-25',
    capacity: 47
  }
};

// ─── Commands ─────────────────────────────────────────────────────────────
const commands = {
  async 'create-sprint'({ sprint }) {
    const def = SPRINT_DEFINITIONS[sprint];
    if (!def) throw new Error(`Unknown sprint: ${sprint}`);
    
    console.log(`Creating sprint: ${def.name}`);
    const result = await jiraRequest('POST', `/sprint`, {
      name: def.name,
      goal: def.goal,
      startDate: `${def.startDate}T09:00:00.000Z`,
      endDate: `${def.endDate}T17:00:00.000Z`,
      originBoardId: CONFIG.boardId
    }, 'agile');
    
    console.log(`✅ Sprint created: ID ${result.id} — ${result.name}`);
    console.log(`   Goal: ${def.goal}`);
    return result;
  },

  async 'start-story'({ issue, assignee, branch, approach }) {
    console.log(`Starting story: ${issue}`);
    
    // Transition to In Progress
    const transitions = await jiraRequest('GET', `/issue/${issue}/transitions`);
    const inProgressTransition = transitions.transitions.find(t => 
      t.name.toLowerCase().includes('progress')
    );
    
    if (inProgressTransition) {
      await jiraRequest('POST', `/issue/${issue}/transitions`, {
        transition: { id: inProgressTransition.id }
      });
    }
    
    // Assign to developer
    if (assignee) {
      await jiraRequest('PUT', `/issue/${issue}/assignee`, { emailAddress: assignee });
    }
    
    // Add start comment
    const comment = `🚀 *Development Started*

*Branch:* \`${branch || `feature/${issue}-implementation`}\`
*Assignee:* ${assignee || 'TBD'}
*Approach:* ${approach || 'Following LLD design — see docs/lld/'}
*Estimated completion:* Following sprint timeline

_Status moved to: In Progress_`;

    await jiraRequest('POST', `/issue/${issue}/comment`, {
      body: { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [{ type: 'text', text: comment }] }] }
    });
    
    console.log(`✅ Story ${issue} moved to In Progress`);
  },

  async 'complete-story'({ issue, pr, coverage, notes, lld }) {
    console.log(`Completing story: ${issue}`);
    
    // Transition to In Review
    const transitions = await jiraRequest('GET', `/issue/${issue}/transitions`);
    const reviewTransition = transitions.transitions.find(t => 
      t.name.toLowerCase().includes('review')
    );
    
    if (reviewTransition) {
      await jiraRequest('POST', `/issue/${issue}/transitions`, {
        transition: { id: reviewTransition.id }
      });
    }
    
    const comment = `✅ *Implementation Complete — Ready for Review*

*PR:* ${pr || 'See branch for PR link'}
*Test Coverage:* ${coverage || 'TBD'}%
*LLD Updated:* ${lld ? `Yes — ${lld}` : 'No changes to architecture'}

*Definition of Done Checklist:*
✅ Code implemented and self-reviewed
✅ Unit tests written (coverage: ${coverage || 'TBD'}%)
✅ Integration tests passing locally
⏳ Code review pending
⏳ SonarQube gate pending
⏳ QA testing pending

${notes ? `*Notes:* ${notes}` : ''}

_Status moved to: In Review_`;

    await jiraRequest('POST', `/issue/${issue}/comment`, {
      body: { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [{ type: 'text', text: comment }] }] }
    });
    
    console.log(`✅ Story ${issue} moved to In Review`);
  },

  async 'done-story'({ issue, summary }) {
    console.log(`Marking done: ${issue}`);
    
    const transitions = await jiraRequest('GET', `/issue/${issue}/transitions`);
    const doneTransition = transitions.transitions.find(t => 
      t.name.toLowerCase() === 'done'
    );
    
    if (doneTransition) {
      await jiraRequest('POST', `/issue/${issue}/transitions`, {
        transition: { id: doneTransition.id }
      });
    }
    
    await jiraRequest('POST', `/issue/${issue}/comment`, {
      body: { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [{ type: 'text', text: `🎉 *Story Done*\n\n${summary || 'All acceptance criteria met. DoD checklist complete. Merged to main.'}` }] }] }
    });
    
    console.log(`✅ Story ${issue} marked Done`);
  },

  async 'log-blocker'({ issue, reason, owner, eta }) {
    console.log(`Logging blocker on: ${issue}`);
    
    // Create blocker issue
    const blockerResult = await jiraRequest('POST', `/issue`, {
      fields: {
        project: { key: CONFIG.projectKey },
        issuetype: { name: 'Bug' },
        summary: `[BLOCKER] ${reason}`,
        priority: { name: 'Highest' },
        labels: ['blocker'],
        description: {
          type: 'doc', version: 1,
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 
            `Blocking: ${issue}\nReason: ${reason}\nOwner to resolve: ${owner || 'TBD'}\nETA: ${eta || 'Unknown'}` 
          }] }]
        }
      }
    });
    
    // Link blocker to story
    await jiraRequest('POST', `/issueLink`, {
      type: { name: 'Blocks' },
      inwardIssue: { key: blockerResult.key },
      outwardIssue: { key: issue }
    });
    
    // Comment on original story
    await jiraRequest('POST', `/issue/${issue}/comment`, {
      body: { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [{ type: 'text', text: 
        `🔴 *BLOCKED*\n\nBlocker: ${blockerResult.key}\nReason: ${reason}\nResolve owner: ${owner || 'TBD'}\nETA: ${eta || 'TBD'}\n\nFlagging in daily standup.`
      }] }] }
    });
    
    console.log(`✅ Blocker created: ${blockerResult.key} — linked to ${issue}`);
  },

  async standup({ sprint }) {
    console.log(`Generating standup report for Sprint ${sprint}...`);
    
    // Fetch all issues in sprint from Jira
    const issues = await jiraRequest('GET', 
      `/board/${CONFIG.boardId}/sprint/current/issue?maxResults=100`,
      null, 'agile'
    );
    
    const byStatus = {
      todo: issues.issues.filter(i => i.fields.status.name === 'To Do'),
      inProgress: issues.issues.filter(i => i.fields.status.name === 'In Progress'),
      inReview: issues.issues.filter(i => i.fields.status.name === 'In Review'),
      done: issues.issues.filter(i => i.fields.status.name === 'Done'),
    };
    
    const report = `
## Daily Standup — Sprint ${sprint} — ${new Date().toDateString()}

### Sprint Progress
- ✅ Done: ${byStatus.done.length} stories
- 👀 In Review: ${byStatus.inReview.length} stories  
- 🔨 In Progress: ${byStatus.inProgress.length} stories
- 📋 Not Started: ${byStatus.todo.length} stories

### In Progress
${byStatus.inProgress.map(i => `- ${i.key}: ${i.fields.summary} (${i.fields.assignee?.displayName || 'Unassigned'})`).join('\n')}

### In Review (needs reviewer attention)
${byStatus.inReview.map(i => `- ${i.key}: ${i.fields.summary}`).join('\n')}

### Blockers
${issues.issues.filter(i => i.fields.labels?.includes('blocker')).map(i => `- 🔴 ${i.key}: ${i.fields.summary}`).join('\n') || '- None'}
`;
    
    console.log(report);
    return report;
  },

  async 'sprint-report'({ sprint }) {
    console.log(`Generating sprint ${sprint} completion report...`);
    
    const def = SPRINT_DEFINITIONS[sprint];
    const issues = await jiraRequest('GET',
      `/board/${CONFIG.boardId}/sprint/current/issue?maxResults=100`,
      null, 'agile'
    );
    
    const done = issues.issues.filter(i => i.fields.status.name === 'Done');
    const incomplete = issues.issues.filter(i => i.fields.status.name !== 'Done');
    const totalPoints = issues.issues.reduce((sum, i) => sum + (i.fields.story_points || 0), 0);
    const completedPoints = done.reduce((sum, i) => sum + (i.fields.story_points || 0), 0);
    
    const report = `
# Sprint ${sprint} Review Report — ${new Date().toDateString()}

## Sprint Goal
"${def?.goal || 'N/A'}"
**Achieved:** ${incomplete.length === 0 ? '✅ YES' : '⚠️ PARTIAL'}

## Velocity
- Committed: ~${def?.capacity || 0} points
- Completed: ${completedPoints} points

## Completed Stories (${done.length})
${done.map(i => `- ✅ ${i.key}: ${i.fields.summary}`).join('\n')}

## Incomplete Stories (${incomplete.length})
${incomplete.map(i => `- ⏳ ${i.key}: ${i.fields.summary} [${i.fields.status.name}]`).join('\n')}

## Actions
- Carry incomplete stories to Sprint ${sprint + 1}
- Review root cause of incomplete items in retrospective
`;
    
    console.log(report);
    return report;
  }
};

// ─── CLI Entry Point ───────────────────────────────────────────────────────
async function main() {
  const [,, command, ...args] = process.argv;
  
  if (!command || !commands[command]) {
    console.log(`Usage: node sprint-manager.js <command> [options]

Commands:
  create-sprint  --sprint <N>
  start-story    --issue <KEY> --assignee <email> --branch <name> --approach <text>
  complete-story --issue <KEY> --pr <url> --coverage <N> --notes <text> --lld <path>
  done-story     --issue <KEY> --summary <text>
  log-blocker    --issue <KEY> --reason <text> --owner <email> --eta <date>
  standup        --sprint <N>
  sprint-report  --sprint <N>
`);
    process.exit(1);
  }
  
  // Parse named args
  const params = {};
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].replace('--', '');
    params[key] = args[i + 1];
  }
  
  try {
    await commands[command](params);
  } catch (err) {
    console.error(`❌ Command failed: ${err.message}`);
    process.exit(1);
  }
}

main();
