import {
  API_ENDPOINTS,
  COMPARISON_TABLES,
  LIMITATIONS_AND_CHALLENGES,
  REFERENCES_LIST,
  STAKEHOLDER_REQUIREMENTS,
  TECH_DEEP_DIVES,
  WORKFLOW_TRACKS,
} from '../data/moduleData';
import {
  BKT_OUTPUT_FIELDS,
  HANDOFF_PATTERNS,
  INTEGRATION_TEST_CASES,
  RL_OUTPUT_FIELDS,
} from '../data/bktRlData';

export function buildFullMarkdownDocument(): string {
  const lines: string[] = [];

  lines.push('# LearnAdapt AI — Adaptive Learning Content');
  lines.push('## Product Requirements and Technical Architecture Specification');
  lines.push('');

  // Section 1
  lines.push('---');
  lines.push('## 1. Introduction to the Assigned Topic');
  lines.push('');
  lines.push(
    'LearnAdapt AI is an adaptive learning content platform designed to replace static, one-size-fits-all instruction with mastery-driven, personalized learning pathways. Rather than forcing every student through identical readings and problem sets at the same pace, LearnAdapt AI continuously estimates each learner’s mastery across syllabus learning objectives and dynamically adjusts content difficulty, modality, and scaffolding—while keeping educators firmly in control.'
  );
  lines.push('');
  lines.push('### Stakeholder Requirements (Student, Teacher, Administrator)');
  lines.push('');
  for (const role of ['student', 'teacher', 'administrator'] as const) {
    const label = role.charAt(0).toUpperCase() + role.slice(1);
    lines.push(`#### ${label} Requirements`);
    const items = STAKEHOLDER_REQUIREMENTS.filter((r) => r.role === role);
    for (const req of items) {
      lines.push(`- **${req.id} (${req.priority} · ${req.type}) — ${req.title}**: ${req.description}`);
      for (const ac of req.acceptanceCriteria) {
        lines.push(`  - Acceptance: ${ac}`);
      }
    }
    lines.push('');
  }

  // Section 2
  lines.push('---');
  lines.push('## 2. Detailed Research and Technical Explanation');
  lines.push('');
  for (const tech of TECH_DEEP_DIVES) {
    lines.push(`### ${tech.name} (${tech.layer})`);
    lines.push(tech.summary);
    lines.push('');
    for (const concept of tech.keyConcepts) {
      lines.push(`- **${concept.title}**: ${concept.detail}`);
    }
    lines.push('');
    lines.push('```' + tech.codeLanguage);
    lines.push(tech.codeSnippet);
    lines.push('```');
    lines.push('');
  }

  // Section 3
  lines.push('---');
  lines.push('## 3. How It Will Be Used in LearnAdapt AI');
  lines.push('');
  for (const track of WORKFLOW_TRACKS) {
    lines.push(`### ${track.label}`);
    lines.push(`*Goal: ${track.goal}*`);
    lines.push('');
    for (const step of track.steps) {
      lines.push(`${step.stepNumber}. **${step.title}** — ${step.summary}`);
      lines.push(`   - **Actor Action**: ${step.actorAction}`);
      lines.push(`   - **Frontend (React)**: ${step.reactBehavior}`);
      lines.push(`   - **Backend (FastAPI)**: \`${step.fastapiEndpoint}\``);
      lines.push(`   - **Database (PostgreSQL)**: ${step.postgresOperation}`);
      lines.push(`   - **AI/ML Decision**: ${step.aiMlDecision}`);
    }
    lines.push('');
  }

  // BKT <-> RL Module Interface & Integration
  lines.push('### BKT ↔ RL Module Interface & Integration Specification');
  lines.push('');
  lines.push('Separate compatible Python modules: `python_modules/contracts.py`, `python_modules/bkt_module.py`, `python_modules/rl_module.py`, and `python_modules/test_bkt_rl_integration.py`.');
  lines.push('');
  lines.push('#### 1. Input & Output Formats (`BKTKnowledgeState` -> `RLRecommendationOutput`)');
  for (const f of BKT_OUTPUT_FIELDS) {
    lines.push(`- **BKT Output \`${f.field}\`** (\`${f.type}\`): ${f.description}`);
  }
  for (const f of RL_OUTPUT_FIELDS) {
    lines.push(`- **RL Output \`${f.field}\`** (\`${f.type}\`): ${f.description}`);
  }
  lines.push('');
  lines.push('#### 2. Passing BKT Results to the RL Module');
  for (const p of HANDOFF_PATTERNS) {
    lines.push(`- **${p.title}** (${p.latency}): ${p.howItWorks}`);
  }
  lines.push('');
  lines.push('#### 3. Integration & Joint Testing Plan');
  for (const tc of INTEGRATION_TEST_CASES) {
    lines.push(`- **${tc.id} — ${tc.name}** (${tc.category}): ${tc.expectedAssertion}`);
  }
  lines.push('');

  // Section 4
  lines.push('---');
  lines.push('## 4. Example, Comparison Tables, APIs & System Architecture');
  lines.push('');
  lines.push('### System Architecture Overview');
  lines.push('```text');
  lines.push('[React SPA Portals] --HTTPS/TLS 1.3--> [CDN / WAF / API Gateway]');
  lines.push('        |');
  lines.push('        v');
  lines.push('[FastAPI Auth & RBAC Middleware (JWT + Tenant Context)]');
  lines.push('        |-----------------------------|');
  lines.push('        v                             v');
  lines.push('[FastAPI Learning & Content API]   [FastAPI Analytics API]');
  lines.push('   |              |                   |');
  lines.push('   v              v                   v');
  lines.push('[BKT/IRT Core] [Redis Cache/Queue]  [PostgreSQL Read Replicas]');
  lines.push('   |              |');
  lines.push('   |              v');
  lines.push('   |       [Celery AI Content & Guardrail Workers]');
  lines.push('   v              |');
  lines.push('[PostgreSQL Primary + JSONB + pgvector + RLS]  [Object Storage]');
  lines.push('```');
  lines.push('');
  lines.push('### Core REST APIs');
  lines.push('');
  for (const ep of API_ENDPOINTS) {
    lines.push(`#### \`${ep.method} ${ep.path}\``);
    lines.push(`- **Purpose**: ${ep.summary}`);
    lines.push(`- **RBAC**: ${ep.rbacRoles} · **Auth**: ${ep.authScheme} · **Rate Limit**: ${ep.rateLimit}`);
    lines.push(`- **Status Codes**: ${ep.statusCodes}`);
    lines.push('');
  }

  for (const table of COMPARISON_TABLES) {
    lines.push(`### ${table.label}`);
    lines.push('');
    lines.push(`| ${table.columns.join(' | ')} |`);
    lines.push(`| ${table.columns.map(() => '---').join(' | ')} |`);
    for (const row of table.rows) {
      lines.push(`| ${row.criterion} | ${row.values.join(' | ')} |`);
    }
    lines.push('');
  }

  // Section 5
  lines.push('---');
  lines.push('## 5. Limitations and Challenges');
  lines.push('');
  for (const lim of LIMITATIONS_AND_CHALLENGES) {
    lines.push(`### ${lim.id}: ${lim.title} (${lim.domain} · ${lim.severity} Severity)`);
    lines.push(`- **Challenge**: ${lim.challenge}`);
    lines.push(`- **Impact**: ${lim.impact}`);
    lines.push(`- **Architectural Mitigation**: ${lim.mitigation}`);
    lines.push('');
  }

  // Section 6
  lines.push('---');
  lines.push('## 6. References and Source Links');
  lines.push('');
  for (const ref of REFERENCES_LIST) {
    lines.push(`- **${ref.title}** (${ref.organization}) — ${ref.url}`);
    lines.push(`  - *Relevance*: ${ref.relevance}`);
  }
  lines.push('');

  return lines.join('\n');
}
