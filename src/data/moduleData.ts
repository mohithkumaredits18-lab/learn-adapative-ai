export type StakeholderRole = 'student' | 'teacher' | 'administrator';
export type RequirementType = 'Functional' | 'Non-Functional';
export type PriorityLevel = 'P0 Critical' | 'P1 High' | 'P2 Medium';

export interface RequirementItem {
  id: string;
  role: StakeholderRole;
  type: RequirementType;
  priority: PriorityLevel;
  title: string;
  description: string;
  acceptanceCriteria: string[];
  systemLayers: string[];
}

export interface TechDeepDive {
  id: 'react' | 'python' | 'fastapi' | 'postgresql' | 'integration';
  name: string;
  layer: string;
  summary: string;
  keyConcepts: { title: string; detail: string }[];
  learnAdaptUsage: string[];
  codeTitle: string;
  codeLanguage: string;
  codeSnippet: string;
  docSourceLabel: string;
  docSourceUrl: string;
}

export interface WorkflowStep {
  stepNumber: number;
  title: string;
  summary: string;
  actorAction: string;
  reactBehavior: string;
  fastapiEndpoint: string;
  postgresOperation: string;
  aiMlDecision: string;
}

export interface WorkflowTrack {
  id: 'student' | 'teacher' | 'administrator';
  label: string;
  subtitle: string;
  goal: string;
  steps: WorkflowStep[];
}

export interface ArchitectureNode {
  id: string;
  label: string;
  shortLabel: string;
  tier: 'Client' | 'Edge & Security' | 'Application' | 'AI/ML & Async' | 'Data';
  technology: string;
  protocol: string;
  description: string;
  responsibilities: string[];
  scalingStrategy: string;
  securityControls: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TraceScenario {
  id: string;
  label: string;
  summary: string;
  latencyBudget: string;
  steps: {
    fromNode: string;
    toNode: string;
    label: string;
    payloadNote: string;
  }[];
}

export interface ApiEndpointSpec {
  id: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  summary: string;
  rbacRoles: string;
  rateLimit: string;
  authScheme: string;
  requestExample: string;
  responseExample: string;
  statusCodes: string;
  notes: string;
}

export interface ComparisonRow {
  criterion: string;
  values: string[];
}

export interface ComparisonTableData {
  id: 'backend' | 'database' | 'security' | 'scalability';
  label: string;
  subtitle: string;
  columns: string[];
  rows: ComparisonRow[];
}

export interface LimitationItem {
  id: string;
  domain: 'AI & Pedagogy' | 'Infrastructure' | 'Security & Privacy';
  severity: 'High' | 'Medium';
  title: string;
  challenge: string;
  impact: string;
  mitigation: string;
}

export interface ReferenceItem {
  id: string;
  category: 'Core Listed Resource' | 'Backend & Data Standard' | 'AI/ML & Security Research';
  title: string;
  organization: string;
  url: string;
  relevance: string;
}

export const DOCUMENT_CHAPTERS = [
  { number: '01', id: 'section-1', label: 'Introduction & Requirements', short: 'Introduction' },
  { number: '02', id: 'section-2', label: 'Technical Research & Stack', short: 'Tech Research' },
  { number: '03', id: 'section-3', label: 'Workflows & LearnAdapt Usage', short: 'LearnAdapt Usage' },
  { number: '04', id: 'section-4', label: 'Architecture, APIs & Tables', short: 'Diagram & APIs' },
  { number: '05', id: 'section-5', label: 'Limitations & Challenges', short: 'Limitations' },
  { number: '06', id: 'section-6', label: 'References & Source Links', short: 'References' },
] as const;

export const STAKEHOLDER_REQUIREMENTS: RequirementItem[] = [
  // STUDENT REQUIREMENTS
  {
    id: 'REQ-STU-01',
    role: 'student',
    type: 'Functional',
    priority: 'P0 Critical',
    title: 'Adaptive Diagnostic Onboarding',
    description:
      'Evaluate a newly enrolled student across prerequisite learning objectives using a short, branching 8-to-12 item diagnostic to initialize their knowledge mastery vector.',
    acceptanceCriteria: [
      'Diagnostic adapts item difficulty after each submitted answer using Item Response Theory (IRT).',
      'Completes baseline placement within 10 minutes and writes initial mastery probabilities to PostgreSQL.',
      'Skips mastered foundational lessons automatically while flagging prerequisite gaps.',
    ],
    systemLayers: ['React Quiz Renderer', 'FastAPI Learning Engine', 'IRT Engine', 'PostgreSQL'],
  },
  {
    id: 'REQ-STU-02',
    role: 'student',
    type: 'Functional',
    priority: 'P0 Critical',
    title: 'Dynamic Learning Path & Content Adaptation',
    description:
      'Continuously tailor lesson difficulty, modality (worked example, concise reading, visual diagram, practice drill), and pacing based on real-time mastery estimates.',
    acceptanceCriteria: [
      'Next activity selection resolves in under 200ms p95 after attempt submission.',
      'Mastery below 0.50 routes to remedial scaffolding; 0.50–0.84 delivers core practice; 0.85+ unlocks stretch problems.',
      'Students can inspect why a specific topic is recommended next.',
    ],
    systemLayers: ['React Lesson Workspace', 'FastAPI Recommendation API', 'BKT Mastery Scorer', 'Redis Cache'],
  },
  {
    id: 'REQ-STU-03',
    role: 'student',
    type: 'Functional',
    priority: 'P1 High',
    title: 'Progressive Hints & Misconception Feedback',
    description:
      'Deliver tiered hints (conceptual nudge, formula reminder, worked step) when a student struggles, logging hint usage so mastery scoring accounts for assisted answers.',
    acceptanceCriteria: [
      'Up to three progressive hint levels per problem without revealing the final answer prematurely.',
      'Incorrect responses map to distractor-specific misconception explanations.',
      'Hint requests decrement mastery gain weight relative to unassisted correct responses.',
    ],
    systemLayers: ['React Hint Drawer', 'FastAPI Content API', 'AI Content Worker', 'PostgreSQL JSONB'],
  },
  {
    id: 'REQ-STU-04',
    role: 'student',
    type: 'Functional',
    priority: 'P1 High',
    title: 'Personal Mastery Map & Spaced Review Queue',
    description:
      'Provide students with a transparent skill tree showing mastered concepts, in-progress objectives, and spaced-repetition refreshers scheduled before knowledge decay.',
    acceptanceCriteria: [
      'Visual skill breakdown displays exact mastery percentage per syllabus standard.',
      'Spaced review items surface automatically when forgetting-curve retention drops below 75%.',
      'Accessible keyboard navigation and WCAG 2.1 AA contrast compliance across all progress charts.',
    ],
    systemLayers: ['React Progress Dashboard', 'FastAPI Analytics Service', 'PostgreSQL Read Replica'],
  },
  {
    id: 'REQ-STU-05',
    role: 'student',
    type: 'Non-Functional',
    priority: 'P0 Critical',
    title: 'Low-Latency & Low-Bandwidth Classroom Resilience',
    description:
      'Ensure lessons load rapidly on school Chromebooks and shared Wi-Fi networks, preserving draft answers locally if transient connectivity drops.',
    acceptanceCriteria: [
      'Initial interactive lesson payload stays under 350 KB gzipped via Vite code splitting.',
      'Attempt submissions support idempotency keys so retried requests never duplicate scores.',
      'Response time remains below 250ms p95 under 500 concurrent students per school.',
    ],
    systemLayers: ['React SPA + CDN', 'API Gateway', 'FastAPI Async Workers'],
  },

  // TEACHER REQUIREMENTS
  {
    id: 'REQ-TCH-01',
    role: 'teacher',
    type: 'Functional',
    priority: 'P0 Critical',
    title: 'Curriculum Authoring & AI Variant Review Studio',
    description:
      'Enable teachers to align modules to curriculum standards, generate differentiated content variants (remedial, core, advanced), and review/approve AI-drafted items before student release.',
    acceptanceCriteria: [
      'No AI-generated lesson or assessment item becomes visible to students until approved by an educator.',
      'Supports rich Markdown, LaTeX math notation, rubrics, and tagged learning objectives.',
      'Maintains immutable content version history in PostgreSQL for auditability.',
    ],
    systemLayers: ['React Authoring Studio', 'FastAPI Content Service', 'AI Generation Queue', 'PostgreSQL'],
  },
  {
    id: 'REQ-TCH-02',
    role: 'teacher',
    type: 'Functional',
    priority: 'P0 Critical',
    title: 'Real-Time Cohort Mastery Heat-Map',
    description:
      'Surface a class-wide matrix mapping every student against every learning objective so teachers immediately see class-level bottlenecks and top misconceptions.',
    acceptanceCriteria: [
      'Aggregates mastery states for cohorts of up to 200 students in under 400ms via indexed PostgreSQL views.',
      'Groups students automatically into Suggested Intervention, On Track, and Ready for Extension.',
      'Clicking any cell opens the student’s recent attempt timeline and misconception tags.',
    ],
    systemLayers: ['React Analytics Grid', 'FastAPI Analytics API', 'PostgreSQL Materialized Views'],
  },
  {
    id: 'REQ-TCH-03',
    role: 'teacher',
    type: 'Functional',
    priority: 'P1 High',
    title: 'Early-Warning Struggling Learner Alerts',
    description:
      'Automatically detect rapid guessing, repeated consecutive errors, or stalled time-on-task and notify teachers with recommended small-group interventions.',
    acceptanceCriteria: [
      'Triggers alert when a student fails 3 consecutive items on the same objective or shows <5s rapid guessing.',
      'Teachers can acknowledge alerts and assign targeted 1-click practice bundles.',
      'Reduces alert fatigue via configurable sensitivity thresholds per class.',
    ],
    systemLayers: ['FastAPI Event Consumer', 'Telemetry Rules Engine', 'PostgreSQL', 'React Alerts Panel'],
  },
  {
    id: 'REQ-TCH-04',
    role: 'teacher',
    type: 'Functional',
    priority: 'P1 High',
    title: 'Human-in-the-Loop Pacing & Override Controls',
    description:
      'Allow teachers to pin required modules, lock upcoming exams, override a student’s recommended difficulty tier, or pause adaptive branching during synchronous lessons.',
    acceptanceCriteria: [
      'Teacher overrides take precedence over AI routing immediately upon save.',
      'Supports both class-wide pacing locks and individual IEP/accommodation overrides.',
      'All overrides log timestamp, teacher ID, and rationale.',
    ],
    systemLayers: ['React Class Controls', 'FastAPI Policy Middleware', 'PostgreSQL'],
  },
  {
    id: 'REQ-TCH-05',
    role: 'teacher',
    type: 'Functional',
    priority: 'P2 Medium',
    title: 'Gradebook & Assessment Outcome Export',
    description:
      'Export longitudinal mastery reports and formative scores in CSV or LMS-compatible formats (LTI 1.3 grade passback) for parent conferences and term reporting.',
    acceptanceCriteria: [
      'Generates CSV reports asynchronously for classes up to 500 learners without blocking API threads.',
      'Maps standard mastery scores (0.0–1.0) cleanly to institutional grading scales.',
      'Respects tenant isolation so teachers can only export their assigned rosters.',
    ],
    systemLayers: ['FastAPI Background Tasks', 'PostgreSQL Read Replica', 'Object Storage'],
  },

  // ADMINISTRATOR REQUIREMENTS
  {
    id: 'REQ-ADM-01',
    role: 'administrator',
    type: 'Functional',
    priority: 'P0 Critical',
    title: 'Multi-Tenant Institution & Roster Provisioning',
    description:
      'Manage schools, academic terms, departments, and bulk user rosters via CSV import, OneRoster, or SSO directory sync (SAML 2.0 / OIDC).',
    acceptanceCriteria: [
      'Strict tenant_id isolation enforced at API dependency layer and PostgreSQL Row-Level Security (RLS).',
      'Bulk roster imports validate schemas via Pydantic and report line-level errors before commit.',
      'Supports role lifecycle transitions (enrollment, graduation, teacher reassignment).',
    ],
    systemLayers: ['React Admin Console', 'FastAPI Auth & Tenant Service', 'PostgreSQL RLS'],
  },
  {
    id: 'REQ-ADM-02',
    role: 'administrator',
    type: 'Non-Functional',
    priority: 'P0 Critical',
    title: 'Role-Based Access Control (RBAC) & Immutable Audit Trail',
    description:
      'Enforce least-privilege permissions across Student, Teacher, Curriculum Lead, and District Admin roles while recording every sensitive data access and configuration change.',
    acceptanceCriteria: [
      'Every FastAPI route validates signed JWT claims and explicit role/scope dependencies.',
      'Audit logs are append-only in PostgreSQL capturing actor, action, resource ID, IP, and UTC timestamp.',
      'Unauthorized cross-tenant or cross-role requests return 403 Forbidden and trigger security alerts.',
    ],
    systemLayers: ['API Gateway', 'FastAPI Security Dependencies', 'PostgreSQL Audit Table'],
  },
  {
    id: 'REQ-ADM-03',
    role: 'administrator',
    type: 'Non-Functional',
    priority: 'P0 Critical',
    title: 'Student Privacy & Regulatory Compliance (FERPA / COPPA / GDPR)',
    description:
      'Protect minors’ educational records through data minimization, encryption at rest (AES-256) and in transit (TLS 1.3), PII tokenization before AI model inference, and right-to-erasure workflows.',
    acceptanceCriteria: [
      'AI/ML prompts and adaptive scoring payloads transmit pseudonymous learner UUIDs—never names or emails.',
      'Configurable data retention schedules automate archival and hard deletion upon district request.',
      'Full encryption enabled on PostgreSQL volumes, backups, and object storage buckets.',
    ],
    systemLayers: ['FastAPI Privacy Proxy', 'AI/ML Worker', 'PostgreSQL', 'Cloud KMS'],
  },
  {
    id: 'REQ-ADM-04',
    role: 'administrator',
    type: 'Functional',
    priority: 'P1 High',
    title: 'AI Guardrails, Model Policies & Usage Quotas',
    description:
      'Provide district administrators with centralized controls to configure content safety filters, approve permitted AI features per grade band, and monitor token/compute budgets.',
    acceptanceCriteria: [
      'Admins can toggle generative hints or adaptive content authoring per school or grade level.',
      'Per-tenant API rate limits and daily AI generation quotas prevent runaway cloud costs.',
      'Content moderation filter blocks unsafe or off-curriculum output prior to teacher review.',
    ],
    systemLayers: ['React Policy Console', 'FastAPI Quota Middleware', 'Redis Rate Limiter', 'AI Guardrails'],
  },
  {
    id: 'REQ-ADM-05',
    role: 'administrator',
    type: 'Non-Functional',
    priority: 'P1 High',
    title: 'High Availability, Observability & Peak Exam Scalability',
    description:
      'Maintain 99.9% uptime across school hours with automated horizontal scaling to handle morning login bursts and district-wide diagnostic assessments.',
    acceptanceCriteria: [
      'Stateless FastAPI containers auto-scale horizontally based on CPU and request queue depth.',
      'PostgreSQL runs with automated daily snapshots, point-in-time recovery, and read replicas.',
      'Structured JSON logs, OpenTelemetry traces, and Prometheus metrics monitor API error rates and p95 latency.',
    ],
    systemLayers: ['Container Orchestrator', 'FastAPI Replicas', 'PostgreSQL HA', 'Observability Stack'],
  },
];

export const TECH_DEEP_DIVES: TechDeepDive[] = [
  {
    id: 'react',
    name: 'React',
    layer: 'Frontend Presentation Layer',
    summary:
      'React is a declarative, component-based JavaScript/TypeScript library for building interactive user interfaces. By modeling each adaptive learning widget—lessons, interactive questions, hint drawers, and teacher mastery matrices—as composable functions of state, React keeps complex UI synchronized with rapidly changing learner telemetry.',
    keyConcepts: [
      {
        title: 'Component Composition & Unidirectional Data Flow',
        detail:
          'UI is decomposed into isolated, reusable components (e.g., QuestionCard, MasteryBar, CohortHeatmap) where state flows down via props and learner actions bubble up via callbacks.',
      },
      {
        title: 'Hooks & Predictable State Management',
        detail:
          'Core hooks (useState, useReducer, useMemo, useEffect) manage interactive lesson state, timer tracking, optimistic answer feedback, and synchronized server state via query caching.',
      },
      {
        title: 'Concurrent Rendering & Code Splitting',
        detail:
          'React.lazy and Suspense split heavy Student, Teacher Studio, and Admin bundles so classroom Chromebooks download only the code needed for the active role.',
      },
      {
        title: 'Accessibility & Design System Consistency',
        detail:
          'Semantic HTML, ARIA live regions for quiz feedback, and keyboard focus management ensure equitable access for learners using assistive technologies.',
      },
    ],
    learnAdaptUsage: [
      'Renders dynamic adaptive lesson blocks (text, math formulas, interactive quizzes, worked hints) directly from structured JSON returned by FastAPI.',
      'Uses optimistic UI updates when students request hints or submit answers, maintaining perceived response times under 100ms.',
      'Powers role-specific workspaces (Student Learning Path, Teacher Cohort Analytics, Admin RBAC Console) inside a single TypeScript codebase.',
    ],
    codeTitle: 'AdaptiveLessonPlayer.tsx — React TypeScript Component',
    codeLanguage: 'tsx',
    codeSnippet: `import { useState } from 'react';

interface ActivityItem {
  id: string;
  prompt: string;
  difficultyTier: 'remedial' | 'core' | 'stretch';
  hints: string[];
}

export function AdaptiveLessonPlayer({ item, onSubmit }: {
  item: ActivityItem;
  onSubmit: (answer: string, hintsUsed: number) => Promise<void>;
}) {
  const [answer, setAnswer] = useState('');
  const [hintIndex, setHintIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!answer.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(answer, hintIndex);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <article aria-live="polite">
      <p>{item.prompt}</p>
      {hintIndex > 0 && <aside>{item.hints[hintIndex - 1]}</aside>}
      <input value={answer} onChange={(e) => setAnswer(e.target.value)} />
      <button onClick={() => setHintIndex((i) => Math.min(i + 1, item.hints.length))}>
        Show Hint ({hintIndex}/{item.hints.length})
      </button>
      <button onClick={handleSubmit} disabled={submitting}>
        {submitting ? 'Evaluating...' : 'Submit Answer'}
      </button>
    </article>
  );
}`,
    docSourceLabel: 'React Official Documentation',
    docSourceUrl: 'https://react.dev/learn',
  },
  {
    id: 'python',
    name: 'Python',
    layer: 'Core Backend & AI/ML Runtime',
    summary:
      'Python unifies LearnAdapt AI’s backend business logic and machine learning pipeline under a single language. With static type annotations, native asyncio concurrency, and industry-standard data science libraries (NumPy, scikit-learn, PyTorch), Python eliminates language boundaries between API serving and psychometric modeling.',
    keyConcepts: [
      {
        title: 'First-Class AI/ML & Psychometrics Ecosystem',
        detail:
          'Direct access to NumPy, SciPy, scikit-learn, and PyTorch makes implementing Bayesian Knowledge Tracing (BKT), Item Response Theory (IRT), and embedding pipelines straightforward.',
      },
      {
        title: 'Type Hints & Static Safety',
        detail:
          'Python 3.11+ type annotations enable strict schema contracts (via Pydantic and mypy), reducing runtime bugs across learner state transitions and API serializers.',
      },
      {
        title: 'Asynchronous Concurrency (asyncio)',
        detail:
          'Non-blocking async/await I/O allows a single Python worker process to handle thousands of concurrent database queries, cache lookups, and external AI calls efficiently.',
      },
      {
        title: 'Task Queue Separation for CPU-Heavy Work',
        detail:
          'CPU-intensive model calibration and batch analytics offload cleanly to Celery or RQ worker pools so the main web event loop remains responsive.',
      },
    ],
    learnAdaptUsage: [
      'Executes real-time Bayesian Knowledge Tracing (BKT) posterior mastery updates on every student attempt in under 2 milliseconds.',
      'Orchestrates LLM-assisted content adaptation, reading-level calibration, and curriculum-aligned hint generation in isolated background workers.',
      'Runs nightly cohort skill-decay calculations and automated psychometric item difficulty recalibration.',
    ],
    codeTitle: 'bkt_engine.py — Bayesian Knowledge Tracing Mastery Update',
    codeLanguage: 'python',
    codeSnippet: `from dataclasses import dataclass

@dataclass(frozen=True)
class BKTParams:
    p_transit: float = 0.18   # Probability of learning a skill after an opportunity
    p_slip: float = 0.10      # Probability of careless error despite mastery
    p_guess: float = 0.20     # Probability of guessing correctly without mastery

def update_mastery(
    prior_mastery: float,
    is_correct: bool,
    hints_used: int = 0,
    params: BKTParams = BKTParams(),
) -> tuple[float, str]:
    # Adjust guess probability upward when progressive hints were used
    effective_guess = min(0.75, params.p_guess + hints_used * 0.15)

    if is_correct:
        numerator = prior_mastery * (1.0 - params.p_slip)
        denominator = numerator + (1.0 - prior_mastery) * effective_guess
    else:
        numerator = prior_mastery * params.p_slip
        denominator = numerator + (1.0 - prior_mastery) * (1.0 - effective_guess)

    posterior = numerator / max(denominator, 1e-9)
    updated = posterior + (1.0 - posterior) * params.p_transit
    next_tier = "remedial" if updated < 0.50 else "core" if updated < 0.85 else "stretch"
    return round(min(max(updated, 0.01), 0.99), 4), next_tier`,
    docSourceLabel: 'Python 3 Official Documentation',
    docSourceUrl: 'https://docs.python.org/3/',
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    layer: 'Async REST API & Security Gateway',
    summary:
      'FastAPI is a modern, high-performance Python web framework built on Starlette (ASGI) and Pydantic v2. It validates every incoming payload at C/Rust-accelerated speed, enforces dependency-injected authentication/RBAC, and automatically generates interactive OpenAPI 3.1 contracts shared with the React frontend.',
    keyConcepts: [
      {
        title: 'ASGI Async Performance (Uvicorn)',
        detail:
          'Handles non-blocking database calls (asyncpg/SQLAlchemy 2.0), Redis lookups, and Server-Sent Events (SSE) streaming without thread starvation.',
      },
      {
        title: 'Pydantic v2 Schema Validation',
        detail:
          'Automatically validates request bodies, query parameters, and response schemas, returning structured 422 errors before malformed input reaches business logic or SQL.',
      },
      {
        title: 'Composable Dependency Injection (Depends)',
        detail:
          'Centralizes JWT verification, role-based access control (Student / Teacher / Admin), tenant isolation, and transactional PostgreSQL session management.',
      },
      {
        title: 'Automatic OpenAPI Documentation',
        detail:
          'Produces live Swagger UI (/docs) and OpenAPI JSON schemas directly from Python type signatures, allowing TypeScript client generation for React.',
      },
    ],
    learnAdaptUsage: [
      'Exposes versioned REST endpoints (/api/v1/*) for authentication, adaptive activity routing, attempt submission, teacher analytics, and admin audit logs.',
      'Validates student attempt payloads, calls the Python BKT mastery scorer, persists transactions to PostgreSQL, and returns the next adaptive recommendation in a single round-trip.',
      'Dispatches heavy AI content variant generation jobs to asynchronous Redis/Celery workers while returning an immediate job status handle.',
    ],
    codeTitle: 'attempts_router.py — FastAPI Async Endpoint with RBAC & Pydantic',
    codeLanguage: 'python',
    codeSnippet: `from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter(prefix="/api/v1/attempts", tags=["adaptive-attempts"])

class AttemptCreate(BaseModel):
    activity_id: UUID
    objective_id: UUID
    submitted_answer: str = Field(min_length=1, max_length=2000)
    hints_used: int = Field(default=0, ge=0, le=3)
    duration_ms: int = Field(ge=200, le=3_600_000)

class AttemptResult(BaseModel):
    is_correct: bool
    updated_mastery: float
    next_difficulty_tier: str
    next_activity_id: UUID

@router.post("", response_model=AttemptResult, status_code=status.HTTP_201_CREATED)
async def submit_attempt(
    payload: AttemptCreate,
    current_user=Depends(require_role("student")),
    db: AsyncSession = Depends(get_db_session),
):
    result = await evaluate_and_adapt(db=db, student=current_user, payload=payload)
    if result is None:
        raise HTTPException(status_code=404, detail="Learning activity not found")
    return result`,
    docSourceLabel: 'FastAPI Official Tutorial',
    docSourceUrl: 'https://fastapi.tiangolo.com/tutorial/',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    layer: 'Primary Relational, JSONB & Vector Database',
    summary:
      'PostgreSQL is an advanced open-source relational database delivering strict ACID transactions, Multi-Version Concurrency Control (MVCC), hybrid JSONB document storage, Row-Level Security (RLS) for multi-tenant schools, and vector similarity search via pgvector.',
    keyConcepts: [
      {
        title: 'Relational Integrity & ACID Transactions',
        detail:
          'Enforces foreign keys across tenants, schools, classes, enrollments, learning objectives, and student attempts so grades and mastery histories never drift out of sync.',
      },
      {
        title: 'Hybrid JSONB for Adaptive Content Payloads',
        detail:
          'Stores flexible interactive question structures, multi-step hints, and misconception metadata in GIN-indexed JSONB columns alongside strictly typed relational keys.',
      },
      {
        title: 'Row-Level Security (RLS) for Multi-Tenancy',
        detail:
          'Database-level policies ensure queries executed in one school district context can never accidentally read or mutate another district’s student records.',
      },
      {
        title: 'Vector Similarity via pgvector',
        detail:
          'Stores dense semantic embeddings of curriculum items directly inside PostgreSQL, enabling hybrid SQL + vector retrieval (filter by grade/standard + rank by conceptual similarity).',
      },
    ],
    learnAdaptUsage: [
      'Stores core normalized entities: tenants, users, courses, learning_objectives, content_items, student_attempts, and mastery_states.',
      'Uses composite B-Tree indexes on (student_id, objective_id, created_at DESC) for fast real-time recommendation lookups and teacher cohort heat-maps.',
      'Serves analytical teacher dashboards from read replicas and refreshed materialized views without adding contention to live student attempt writes.',
    ],
    codeTitle: 'schema.sql — LearnAdapt AI Core PostgreSQL Tables & Indexes',
    codeLanguage: 'sql',
    codeSnippet: `CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

CREATE TABLE mastery_states (
    tenant_id       UUID NOT NULL,
    student_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    objective_id    UUID NOT NULL REFERENCES learning_objectives(id),
    mastery_prob    NUMERIC(5,4) NOT NULL CHECK (mastery_prob BETWEEN 0.0000 AND 1.0000),
    difficulty_tier VARCHAR(16) NOT NULL CHECK (difficulty_tier IN ('remedial', 'core', 'stretch')),
    attempts_count  INTEGER NOT NULL DEFAULT 0,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (student_id, objective_id)
);

CREATE TABLE student_attempts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    student_id      UUID NOT NULL REFERENCES users(id),
    content_item_id UUID NOT NULL REFERENCES content_items(id),
    is_correct      BOOLEAN NOT NULL,
    hints_used      SMALLINT NOT NULL DEFAULT 0,
    telemetry_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_attempts_student_time
    ON student_attempts (tenant_id, student_id, created_at DESC);
CREATE INDEX idx_content_embedding
    ON content_items USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);`,
    docSourceLabel: 'PostgreSQL Official Documentation',
    docSourceUrl: 'https://www.postgresql.org/docs/current/',
  },
  {
    id: 'integration',
    name: 'Full-Stack & AI/ML Integration',
    layer: 'End-to-End Orchestration',
    summary:
      'LearnAdapt AI separates synchronous low-latency adaptation from asynchronous generative AI workloads. React communicates exclusively with FastAPI over TLS-encrypted REST/JSON (plus SSE for streaming explanations), FastAPI reads/writes transactional state in PostgreSQL and caches hot mastery vectors in Redis, and Python ML workers handle both millisecond psychometric scoring and background content adaptation.',
    keyConcepts: [
      {
        title: 'Frontend ↔ Backend Contract (React ↔ FastAPI)',
        detail:
          'Typed REST APIs generated from FastAPI’s OpenAPI spec ensure request/response parity. JWT Bearer tokens authenticate every call; idempotency headers protect attempt writes.',
      },
      {
        title: 'Backend ↔ Database Layer (FastAPI ↔ PostgreSQL + Redis)',
        detail:
          'SQLAlchemy 2.0 Async + asyncpg connection pooling (via PgBouncer) handle transactional writes, while Redis caches active learner mastery profiles (TTL 15 min) for sub-50ms reads.',
      },
      {
        title: 'Real-Time vs. Asynchronous AI/ML Dual Path',
        detail:
          'Fast path: lightweight BKT/IRT scoring executes inline inside FastAPI (<5ms) for instant next-item routing. Slow path: LLM content variant drafting and embedding generation run via Redis/Celery workers.',
      },
      {
        title: 'Graceful Degradation & Pedagogical Guardrails',
        detail:
          'If an external LLM provider experiences latency or outage, LearnAdapt AI falls back seamlessly to teacher-approved PostgreSQL item banks and rule-based prerequisite graphs.',
      },
    ],
    learnAdaptUsage: [
      'Guarantees zero disruption during live classroom lessons even when generative AI APIs throttle or spike in latency.',
      'Strips all personally identifiable information (PII) inside FastAPI before any text leaves the application boundary toward an AI model.',
      'Enables closed-loop continuous improvement: every student attempt stored in PostgreSQL feeds offline item-difficulty calibration jobs.',
    ],
    codeTitle: 'integration_pipeline.py — Sync Fast Path + Async AI Worker Dispatch',
    codeLanguage: 'python',
    codeSnippet: `async def evaluate_and_adapt(db, redis_client, task_queue, student, payload):
    # 1. Read hot mastery state from Redis (fallback to PostgreSQL)
    prior = await get_mastery_cached(db, redis_client, student.id, payload.objective_id)

    # 2. Fast-path synchronous BKT mastery update (<2ms in-process)
    new_prob, next_tier = update_mastery(prior, payload.is_correct, payload.hints_used)

    # 3. ACID transaction: insert attempt + upsert mastery_states in PostgreSQL
    async with db.begin():
        await insert_attempt(db, student.tenant_id, student.id, payload)
        await upsert_mastery(db, student.tenant_id, student.id, payload.objective_id, new_prob, next_tier)

    # 4. Invalidate/refresh Redis cache & select next approved item via SQL + pgvector
    await redis_client.setex(f"mastery:{student.id}:{payload.objective_id}", 900, str(new_prob))
    next_item = await fetch_next_content_item(db, payload.objective_id, next_tier, student.id)

    # 5. Slow-path async dispatch: if struggling streak detected, queue teacher alert & scaffold
    if new_prob < 0.35:
        task_queue.send_task("workers.generate_remediation_brief", args=[str(student.id), str(payload.objective_id)])

    return {"updated_mastery": new_prob, "next_difficulty_tier": next_tier, "next_activity": next_item}`,
    docSourceLabel: 'FastAPI Async & Background Tasks Guide',
    docSourceUrl: 'https://fastapi.tiangolo.com/async/',
  },
];

export const WORKFLOW_TRACKS: WorkflowTrack[] = [
  {
    id: 'student',
    label: 'Student Workflow',
    subtitle: 'Personalized mastery progression from diagnostic placement to adaptive practice',
    goal: 'Keep every learner inside their Zone of Proximal Development without waiting for manual grading.',
    steps: [
      {
        stepNumber: 1,
        title: 'Authenticate & Launch Course',
        summary: 'Student signs in via school SSO or credentials and opens their assigned subject workspace.',
        actorAction: 'Clicks "Algebra Foundations — Unit 3" on the student home screen.',
        reactBehavior: 'Loads code-split StudentWorkspace chunk; attaches short-lived JWT Bearer token to API requests.',
        fastapiEndpoint: 'GET /api/v1/learners/me/courses',
        postgresOperation: 'SELECT enrolled courses & active pacing locks filtered by tenant_id and student_id.',
        aiMlDecision: 'Checks if baseline diagnostic mastery vector exists; flags onboarding if absent.',
      },
      {
        stepNumber: 2,
        title: 'Adaptive Diagnostic Check',
        summary: 'New learners complete a concise adaptive placement probe to establish baseline skill probabilities.',
        actorAction: 'Answers 8–10 branching items spanning core unit prerequisites.',
        reactBehavior: 'Renders single-question focus canvas with keyboard navigation and progress indicator.',
        fastapiEndpoint: 'POST /api/v1/diagnostics/{session_id}/respond',
        postgresOperation: 'INSERT diagnostic responses; initializes rows in mastery_states table.',
        aiMlDecision: 'IRT 2PL estimator narrows theta (ability score) after each response to minimize question count.',
      },
      {
        stepNumber: 3,
        title: 'Receive Adaptive Content',
        summary: 'System delivers the highest-value lesson or problem matched to current mastery and preferred modality.',
        actorAction: 'Reviews worked visual example and begins interactive problem set.',
        reactBehavior: 'Hydrates structured JSONB content blocks (prose, formula, interactive widget) with zero layout shift.',
        fastapiEndpoint: 'GET /api/v1/learners/me/next-activity?objective_id=...',
        postgresOperation: 'Hybrid SQL + pgvector query picks unattempted, teacher-approved item matching difficulty_tier.',
        aiMlDecision: 'Ranks candidate items by mastery gap, novelty, and prerequisite readiness.',
      },
      {
        stepNumber: 4,
        title: 'Attempt & Progressive Scaffolding',
        summary: 'Student submits an answer or requests tiered hints when encountering friction.',
        actorAction: 'Requests Hint 1 (concept reminder), then submits final worked answer.',
        reactBehavior: 'Tracks active time-on-task and hint count locally; sends idempotent POST payload on submit.',
        fastapiEndpoint: 'POST /api/v1/attempts',
        postgresOperation: 'ACID INSERT into student_attempts with telemetry_json (hints, latency, misconception tag).',
        aiMlDecision: 'Detects specific distractor misconception and returns targeted formative explanation.',
      },
      {
        stepNumber: 5,
        title: 'Real-Time Mastery Recalculation',
        summary: 'Knowledge tracing engine updates mastery probability and determines whether to scaffold or advance.',
        actorAction: 'Sees immediate explanation and updated objective mastery gauge (e.g., 64% → 76%).',
        reactBehavior: 'Smoothly transitions mastery indicator and unlocks "Continue to Next Activity" action.',
        fastapiEndpoint: 'Inline response from POST /api/v1/attempts (<200ms p95)',
        postgresOperation: 'UPSERT mastery_states (mastery_prob, difficulty_tier, attempts_count) + refresh Redis key.',
        aiMlDecision: 'BKT posterior formula updates P(L_n) with hint-adjusted guess parameter; switches tier if threshold crossed.',
      },
      {
        stepNumber: 6,
        title: 'Spaced Review & Mastery Reflection',
        summary: 'Completed objectives enter spaced-repetition scheduling to prevent long-term forgetting.',
        actorAction: 'Reviews personal skill map and completes quick 2-minute retention check from last week.',
        reactBehavior: 'Displays color+text coded mastery breakdown and upcoming review schedule.',
        fastapiEndpoint: 'GET /api/v1/learners/me/mastery-map',
        postgresOperation: 'Reads aggregated mastery_states from PostgreSQL read replica.',
        aiMlDecision: 'Forgetting-curve scheduler prioritizes objectives whose projected retention dropped below 75%.',
      },
    ],
  },
  {
    id: 'teacher',
    label: 'Teacher Workflow',
    subtitle: 'Curriculum curation, live cohort mastery monitoring, and targeted human intervention',
    goal: 'Amplify educator judgment with real-time visibility while keeping teachers in final control of pedagogy.',
    steps: [
      {
        stepNumber: 1,
        title: 'Configure Course & Standards',
        summary: 'Teacher selects curriculum standards, sets unit pacing windows, and imports class roster.',
        actorAction: 'Maps Unit 3 objectives and sets mastery target threshold to 85%.',
        reactBehavior: 'Validates date windows and prerequisite graph in React Curriculum Builder.',
        fastapiEndpoint: 'POST /api/v1/courses/{course_id}/objectives',
        postgresOperation: 'INSERT/UPDATE course_objectives and pacing_rules within a single transaction.',
        aiMlDecision: 'Builds directed acyclic prerequisite graph (DAG) used by the routing engine.',
      },
      {
        stepNumber: 2,
        title: 'Curate & Approve AI Content Variants',
        summary: 'Teacher generates remedial/stretch variants for a tough concept and edits before publishing.',
        actorAction: 'Clicks "Draft Remedial Variant", tweaks wording, and clicks "Approve & Publish".',
        reactBehavior: 'Polls async job status (or streams via SSE) and displays side-by-side diff editor.',
        fastapiEndpoint: 'POST /api/v1/content/adapt & PATCH /api/v1/content/{id}/approve',
        postgresOperation: 'Writes versioned content_items row with status="approved", approved_by=teacher_id, and pgvector embedding.',
        aiMlDecision: 'Async AI worker generates reading-level-adjusted explanation grounded strictly in syllabus text.',
      },
      {
        stepNumber: 3,
        title: 'Monitor Live Cohort Heat-Map',
        summary: 'During or after class, teacher inspects student-by-objective mastery across the entire roster.',
        actorAction: 'Filters matrix to "Objective 3.2: Linear Inequalities" to spot bottlenecks.',
        reactBehavior: 'Renders sortable, tabular-numeral mastery grid with explicit tier labels (Remedial / Core / Mastered).',
        fastapiEndpoint: 'GET /api/v1/classes/{class_id}/mastery-summary',
        postgresOperation: 'Queries indexed materialized view on PostgreSQL read replica (<400ms for 200 students).',
        aiMlDecision: 'Clusters top class-wide misconceptions so teacher can address them in a 5-minute mini-lesson.',
      },
      {
        stepNumber: 4,
        title: 'Triage Early-Warning Alerts',
        summary: 'System highlights learners exhibiting repeated errors, stalled engagement, or rapid guessing.',
        actorAction: 'Opens alert for 4 students stuck on sign-flipping in negative inequalities.',
        reactBehavior: 'Displays concise evidence card (attempt streak, hint rate, avg time) beside intervention actions.',
        fastapiEndpoint: 'GET /api/v1/classes/{class_id}/alerts',
        postgresOperation: 'SELECT open intervention_alerts joined with recent student_attempts.',
        aiMlDecision: 'Anomaly rules + mastery slope detector surface struggling learners before summative exams.',
      },
      {
        stepNumber: 5,
        title: 'Apply Pedagogical Override',
        summary: 'Teacher pins a guided mini-lesson for a subgroup or overrides AI difficulty for an IEP learner.',
        actorAction: 'Assigns "Guided Sign-Flip Practice" to the 4 flagged students with extended time.',
        reactBehavior: 'Confirms override with immediate optimistic update on the class roster view.',
        fastapiEndpoint: 'POST /api/v1/classes/{class_id}/overrides',
        postgresOperation: 'INSERT teacher_overrides; invalidates affected students’ Redis next-activity cache.',
        aiMlDecision: 'Policy engine honors teacher override with highest precedence before resuming adaptive routing.',
      },
      {
        stepNumber: 6,
        title: 'Export Longitudinal Reports',
        summary: 'Teacher exports standards-based mastery growth summaries for grading and family conferences.',
        actorAction: 'Exports CSV gradebook report for Term 1 Standards Mastery.',
        reactBehavior: 'Triggers async download job and presents ready download link upon completion.',
        fastapiEndpoint: 'POST /api/v1/classes/{class_id}/exports',
        postgresOperation: 'Reads historical mastery snapshots from read replica; logs export event in audit_logs.',
        aiMlDecision: 'Computes learning velocity and growth delta from initial diagnostic to current mastery.',
      },
    ],
  },
  {
    id: 'administrator',
    label: 'Administrator Workflow',
    subtitle: 'Institutional provisioning, RBAC governance, privacy compliance, and platform health',
    goal: 'Guarantee multi-tenant security, regulatory compliance, and predictable cost at district scale.',
    steps: [
      {
        stepNumber: 1,
        title: 'Provision Schools & SSO Identity',
        summary: 'District admin configures SAML 2.0 / OIDC identity provider and syncs school rosters.',
        actorAction: 'Connects district Google Workspace / Clever SSO and uploads term roster mapping.',
        reactBehavior: 'Runs client-side schema preview before submitting bulk roster batch.',
        fastapiEndpoint: 'POST /api/v1/admin/tenants/{tenant_id}/rosters/sync',
        postgresOperation: 'Bulk UPSERT into users & enrollments under strict tenant_id isolation.',
        aiMlDecision: 'None — purely deterministic identity & provisioning pipeline.',
      },
      {
        stepNumber: 2,
        title: 'Configure RBAC & AI Guardrails',
        summary: 'Sets role permissions, grade-band AI feature flags, and monthly content generation quotas.',
        actorAction: 'Enables teacher-approved AI hints for Grades 6–12 while disabling unmoderated chat.',
        reactBehavior: 'Displays clear policy matrix with explicit confirmation on high-impact changes.',
        fastapiEndpoint: 'PATCH /api/v1/admin/tenants/{tenant_id}/policies',
        postgresOperation: 'Updates tenant_policies table and appends immutable record to audit_logs.',
        aiMlDecision: 'AI Gateway reads tenant policy before invoking any model or content generation worker.',
      },
      {
        stepNumber: 3,
        title: 'Verify Privacy & Data Retention',
        summary: 'Audits FERPA/COPPA compliance, PII tokenization status, and handles erasure requests.',
        actorAction: 'Executes verified student record archival/deletion request for a transferred student.',
        reactBehavior: 'Shows step-by-step compliance checklist and downloadable erasure certificate.',
        fastapiEndpoint: 'DELETE /api/v1/admin/privacy/subjects/{student_id}',
        postgresOperation: 'Cascades PII scrub across users/attempts while keeping anonymized aggregate metrics.',
        aiMlDecision: 'Ensures pseudonymous learner embeddings contain zero personally identifiable tokens.',
      },
      {
        stepNumber: 4,
        title: 'Monitor Capacity & Audit Logs',
        summary: 'Reviews API throughput, AI quota consumption, and security audit trail ahead of exam weeks.',
        actorAction: 'Inspects audit trail and verifies autoscaling limits before district diagnostic week.',
        reactBehavior: 'Renders filterable, paginated audit log table with tabular timestamps and CSV export.',
        fastapiEndpoint: 'GET /api/v1/admin/audit-logs?start=...&end=...',
        postgresOperation: 'Index scan on append-only audit_logs partitioned by month.',
        aiMlDecision: 'Forecasts peak worker queue depth from scheduled diagnostic calendars.',
      },
    ],
  },
];

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: 'react-spa',
    label: 'React SPA Portals',
    shortLabel: 'React 19 + TS',
    tier: 'Client',
    technology: 'React, TypeScript, Tailwind CSS, Vite',
    protocol: 'HTTPS / TLS 1.3 · REST JSON & SSE',
    description:
      'Role-scoped single-page web application delivering the Student Adaptive Workspace, Teacher Authoring & Analytics Studio, and Admin Governance Console.',
    responsibilities: [
      'Renders dynamic adaptive lesson payloads, math notation, and progressive hint drawers.',
      'Manages optimistic UI states, offline draft buffering, and WCAG AA accessibility.',
      'Enforces client-side route guards aligned with decoded role claims (backed by server RBAC).',
    ],
    scalingStrategy: 'Static asset bundles served globally via CDN edge caching with immutable content hashes.',
    securityControls: 'Strict CSP headers, XSS-safe React bindings, short-lived access tokens + HttpOnly refresh cookies.',
    x: 40,
    y: 44,
    width: 240,
    height: 76,
  },
  {
    id: 'cdn-waf',
    label: 'CDN, WAF & API Gateway',
    shortLabel: 'Edge Gateway',
    tier: 'Edge & Security',
    technology: 'Cloud CDN, Web Application Firewall, Reverse Proxy',
    protocol: 'TLS 1.3 Termination · HTTP/2',
    description:
      'Single hardened ingress boundary protecting LearnAdapt AI from DDoS, credential stuffing, and bursty classroom traffic while routing API calls to FastAPI.',
    responsibilities: [
      'Terminates TLS 1.3 and enforces HSTS + CORS origin allowlists.',
      'Applies per-IP and per-tenant token-bucket rate limiting backed by Redis.',
      'Distributes incoming traffic evenly across stateless FastAPI container replicas.',
    ],
    scalingStrategy: 'Globally distributed edge PoPs with automated L4/L7 traffic absorption.',
    securityControls: 'OWASP Core Rule Set (SQLi/XSS filtering), payload size limits, bot mitigation.',
    x: 340,
    y: 44,
    width: 240,
    height: 76,
  },
  {
    id: 'auth-rbac',
    label: 'Auth, SSO & RBAC Middleware',
    shortLabel: 'FastAPI Security',
    tier: 'Application',
    technology: 'FastAPI Depends, OAuth2/OIDC, PyJWT, SAML 2.0',
    protocol: 'JWT RS256 · Internal Middleware',
    description:
      'Centralized FastAPI dependency layer verifying user identity, school tenant context, and fine-grained role permissions before any route executes.',
    responsibilities: [
      'Validates JWT signatures, expiration, and revocation lists on every API call.',
      'Injects verified tenant_id into PostgreSQL session variables for Row-Level Security.',
      'Records sensitive admin/teacher actions to the append-only audit log.',
    ],
    scalingStrategy: 'Stateless asymmetric key verification (JWKS cached in memory); scales linearly with API pods.',
    securityControls: 'Zero-trust RBAC decorators, MFA for admins, PII stripping before AI dispatch.',
    x: 640,
    y: 44,
    width: 240,
    height: 76,
  },
  {
    id: 'fastapi-learning',
    label: 'FastAPI Learning & Content API',
    shortLabel: 'FastAPI Core',
    tier: 'Application',
    technology: 'Python 3.12, FastAPI, Pydantic v2, Uvicorn/Gunicorn',
    protocol: 'ASGI Async · SQLAlchemy 2.0',
    description:
      'High-concurrency async API serving student diagnostics, attempt evaluation, adaptive next-activity selection, and teacher curriculum authoring.',
    responsibilities: [
      'Validates all payloads strictly via Pydantic v2 schemas.',
      'Executes sub-200ms synchronous attempt grading + BKT mastery updates.',
      'Dispatches asynchronous AI content adaptation and report export jobs.',
    ],
    scalingStrategy: 'Horizontal Pod Autoscaling (HPA) on CPU/request latency; zero local session state.',
    securityControls: 'Parameterized queries only, idempotency keys on writes, strict OpenAPI schema bounds.',
    x: 200,
    y: 186,
    width: 260,
    height: 82,
  },
  {
    id: 'fastapi-analytics',
    label: 'FastAPI Analytics & Telemetry API',
    shortLabel: 'Analytics Service',
    tier: 'Application',
    technology: 'Python, FastAPI, Async SQL Read Pool',
    protocol: 'ASGI Async · Read-Replica SQL',
    description:
      'Dedicated read-optimized FastAPI service powering Teacher Cohort Heat-Maps, Early-Warning Alerts, and Administrator Compliance Dashboards.',
    responsibilities: [
      'Queries PostgreSQL read replicas and materialized views to protect live student writes.',
      'Computes class-wide misconception clusters and longitudinal skill growth metrics.',
      'Streams CSV/LTI gradebook exports asynchronously for large rosters.',
    ],
    scalingStrategy: 'Independent horizontal scaling tuned for memory-heavy aggregations.',
    securityControls: 'Roster-scoped teacher authorization; anonymized reporting views for district admins.',
    x: 520,
    y: 186,
    width: 260,
    height: 82,
  },
  {
    id: 'bkt-irt-engine',
    label: 'Adaptive AI/ML Engine (BKT / IRT)',
    shortLabel: 'BKT & IRT Core',
    tier: 'AI/ML & Async',
    technology: 'Python, NumPy, scikit-learn, PyTorch',
    protocol: 'In-Process / Internal gRPC',
    description:
      'Psychometric modeling engine estimating student mastery probabilities in real time and ranking the optimal next learning activity.',
    responsibilities: [
      'Runs Bayesian Knowledge Tracing (BKT) posterior updates in <2ms per attempt.',
      'Computes Item Response Theory (IRT) placement estimates during diagnostics.',
      'Evaluates forgetting-curve retention to schedule spaced repetition reviews.',
    ],
    scalingStrategy: 'Lightweight deterministic inference runs horizontally alongside API workers; nightly calibration runs as batch jobs.',
    securityControls: 'Operates strictly on pseudonymous student UUIDs and numeric telemetry—zero PII.',
    x: 40,
    y: 334,
    width: 250,
    height: 82,
  },
  {
    id: 'redis-broker',
    label: 'Redis Cache & Task Queue',
    shortLabel: 'Redis + Celery',
    tier: 'AI/ML & Async',
    technology: 'Redis 7 Cluster, Celery Workers',
    protocol: 'RESP3 over TLS',
    description:
      'In-memory data store acting as both a sub-millisecond mastery profile cache / rate limiter and an asynchronous message broker for heavy AI tasks.',
    responsibilities: [
      'Caches active learner mastery vectors (15-min TTL) to cut repetitive DB reads by 70%+.',
      'Queues teacher AI content adaptation jobs, embedding generation, and bulk CSV exports.',
      'Enforces distributed per-tenant rate limits and idempotency keys.',
    ],
    scalingStrategy: 'Redis Cluster with sentinel failover and separate worker autoscaling queues by priority.',
    securityControls: 'In-transit TLS, AUTH credentials via secret manager, no unencrypted PII stored in cache.',
    x: 335,
    y: 334,
    width: 245,
    height: 82,
  },
  {
    id: 'ai-content-worker',
    label: 'AI Content & Guardrail Workers',
    shortLabel: 'LLM + Safety',
    tier: 'AI/ML & Async',
    technology: 'Python Celery Workers, Embedding & LLM APIs',
    protocol: 'Async Queue · Outbound HTTPS',
    description:
      'Isolated background workers generating differentiated lesson explanations, progressive hints, and semantic embeddings under strict curriculum guardrails.',
    responsibilities: [
      'Drafts remedial/core/stretch variants grounded in approved syllabus documents.',
      'Runs automated toxicity, grade-level readability, and factual-grounding checks.',
      'Saves drafts in pending_review state requiring explicit teacher approval.',
    ],
    scalingStrategy: 'Queue-depth autoscaled workers with exponential backoff and circuit breakers.',
    securityControls: 'PII redaction proxy, zero-data-retention model endpoints, per-tenant token quotas.',
    x: 625,
    y: 334,
    width: 255,
    height: 82,
  },
  {
    id: 'postgres-primary',
    label: 'PostgreSQL Primary + pgvector',
    shortLabel: 'PostgreSQL Primary',
    tier: 'Data',
    technology: 'PostgreSQL 16, PgBouncer, JSONB, pgvector, RLS',
    protocol: 'PostgreSQL Wire Protocol (TLS)',
    description:
      'Authoritative ACID relational database storing tenants, users, curriculum graphs, versioned JSONB content items, vector embeddings, and student attempts.',
    responsibilities: [
      'Enforces relational integrity, Row-Level Security (RLS), and ACID transactions.',
      'Indexes structured telemetry in JSONB and semantic curriculum vectors via pgvector.',
      'Handles pooled connections via PgBouncer to prevent connection exhaustion.',
    ],
    scalingStrategy: 'Vertical compute scaling + table partitioning on student_attempts by academic term + PgBouncer pooling.',
    securityControls: 'AES-256 encryption at rest, TLS in transit, RLS tenant policies, automated PITR backups.',
    x: 75,
    y: 482,
    width: 265,
    height: 78,
  },
  {
    id: 'postgres-replica',
    label: 'PostgreSQL Read Replicas',
    shortLabel: 'Read Replicas',
    tier: 'Data',
    technology: 'PostgreSQL Streaming Replication + Materialized Views',
    protocol: 'Async Streaming Replication',
    description:
      'Dedicated read-only replicas isolating heavy teacher cohort analytics, longitudinal exports, and admin audit queries from live student write traffic.',
    responsibilities: [
      'Serves Teacher Cohort Heat-Maps and district reporting dashboards.',
      'Hosts refreshed materialized views for sub-400ms class mastery summaries.',
      'Provides warm standby failover capability for 99.9% high availability.',
    ],
    scalingStrategy: 'Add horizontal read replicas per region as teacher analytics concurrency grows.',
    securityControls: 'Identical RLS policies, encrypted replication channel, read-only DB credentials.',
    x: 380,
    y: 482,
    width: 235,
    height: 78,
  },
  {
    id: 'object-storage',
    label: 'Encrypted Object Storage',
    shortLabel: 'Media & Exports',
    tier: 'Data',
    technology: 'S3-Compatible Object Storage + KMS',
    protocol: 'Pre-Signed HTTPS URLs',
    description:
      'Durable blob storage for rich curriculum diagrams, audio narrations, teacher-uploaded worksheets, and asynchronously generated gradebook CSV exports.',
    responsibilities: [
      'Stores static instructional media served via signed, time-limited CDN URLs.',
      'Holds encrypted export archives with automatic 24-hour lifecycle expiration.',
      'Maintains off-site encrypted database backup snapshots.',
    ],
    scalingStrategy: 'Virtually unlimited durable storage (11 nines durability) with zero server disk pressure.',
    securityControls: 'Private buckets only, short-lived pre-signed URLs, KMS-managed encryption keys.',
    x: 655,
    y: 482,
    width: 225,
    height: 78,
  },
];

export const TRACE_SCENARIOS: TraceScenario[] = [
  {
    id: 'student-attempt',
    label: 'Trace 1: Student Submits Adaptive Answer',
    summary: 'End-to-end synchronous hot path showing how an answer updates mastery and picks the next item in <200ms.',
    latencyBudget: 'Target p95: 145 ms',
    steps: [
      {
        fromNode: 'react-spa',
        toNode: 'cdn-waf',
        label: '1. HTTPS POST /api/v1/attempts',
        payloadNote: 'React sends submitted_answer, hints_used, duration_ms, and Idempotency-Key over TLS 1.3.',
      },
      {
        fromNode: 'cdn-waf',
        toNode: 'auth-rbac',
        label: '2. WAF Inspect & JWT Verify',
        payloadNote: 'Edge gateway enforces rate limit; FastAPI security dependency verifies student role & tenant_id.',
      },
      {
        fromNode: 'auth-rbac',
        toNode: 'fastapi-learning',
        label: '3. Pydantic v2 Validation',
        payloadNote: 'Validates schema types & bounds, then checks Redis for cached mastery state.',
      },
      {
        fromNode: 'fastapi-learning',
        toNode: 'bkt-irt-engine',
        label: '4. Real-Time BKT Mastery Update',
        payloadNote: 'Computes updated mastery probability P(L_n) and selects difficulty_tier in ~2ms.',
      },
      {
        fromNode: 'fastapi-learning',
        toNode: 'postgres-primary',
        label: '5. ACID Commit + pgvector Pick',
        payloadNote: 'Inserts attempt, upserts mastery_states, and retrieves next teacher-approved item.',
      },
      {
        fromNode: 'fastapi-learning',
        toNode: 'redis-broker',
        label: '6. Refresh Cache & Return JSON',
        payloadNote: 'Updates Redis mastery TTL and returns feedback + next_activity_id to React UI.',
      },
    ],
  },
  {
    id: 'teacher-analytics',
    label: 'Trace 2: Teacher Loads Cohort Heat-Map',
    summary: 'Read-isolated analytics path ensuring heavy classroom aggregations never slow down live student quizzes.',
    latencyBudget: 'Target p95: 290 ms',
    steps: [
      {
        fromNode: 'react-spa',
        toNode: 'cdn-waf',
        label: '1. GET /classes/{id}/mastery-summary',
        payloadNote: 'Teacher dashboard requests unit mastery matrix for 35 enrolled students.',
      },
      {
        fromNode: 'cdn-waf',
        toNode: 'auth-rbac',
        label: '2. Verify Teacher Roster Scope',
        payloadNote: 'Confirms teacher JWT matches assigned class_id inside the authenticated tenant.',
      },
      {
        fromNode: 'auth-rbac',
        toNode: 'fastapi-analytics',
        label: '3. Route to Analytics Service',
        payloadNote: 'Isolated read-optimized FastAPI service checks Redis for 60s cached class summary.',
      },
      {
        fromNode: 'fastapi-analytics',
        toNode: 'postgres-replica',
        label: '4. Query Read Replica View',
        payloadNote: 'Fetches indexed student-by-objective aggregates without touching PostgreSQL Primary.',
      },
    ],
  },
  {
    id: 'ai-content-adapt',
    label: 'Trace 3: Teacher Generates AI Remedial Variant',
    summary: 'Asynchronous slow path keeping generative AI latency and safety validation isolated from web threads.',
    latencyBudget: 'Async Ack: 65 ms · Worker Draft: 3.2 s',
    steps: [
      {
        fromNode: 'react-spa',
        toNode: 'cdn-waf',
        label: '1. POST /api/v1/content/adapt',
        payloadNote: 'Teacher requests a Grade-7 remedial explanation for Objective 3.2.',
      },
      {
        fromNode: 'cdn-waf',
        toNode: 'fastapi-learning',
        label: '2. Quota & Policy Check',
        payloadNote: 'FastAPI verifies teacher role, tenant AI policy, and daily token quota; returns 202 Accepted.',
      },
      {
        fromNode: 'fastapi-learning',
        toNode: 'redis-broker',
        label: '3. Enqueue Celery Adaptation Job',
        payloadNote: 'Pushes sanitized curriculum context (zero student PII) onto the Redis task queue.',
      },
      {
        fromNode: 'redis-broker',
        toNode: 'ai-content-worker',
        label: '4. Generate & Run Safety Checks',
        payloadNote: 'Worker drafts scaffolded variant, checks reading level & factual grounding, builds embedding.',
      },
      {
        fromNode: 'ai-content-worker',
        toNode: 'postgres-primary',
        label: '5. Persist Draft for Review',
        payloadNote: 'Saves content_item with status="pending_review" for explicit teacher approval.',
      },
    ],
  },
];

export const API_ENDPOINTS: ApiEndpointSpec[] = [
  {
    id: 'auth-token',
    method: 'POST',
    path: '/api/v1/auth/token',
    summary: 'Authenticate user via SSO callback or credentials and issue scoped JWT access token.',
    rbacRoles: 'Public (Rate-Limited)',
    rateLimit: '10 req / min per IP',
    authScheme: 'OAuth2 Password / OIDC Exchange',
    statusCodes: '200 OK · 401 Unauthorized · 429 Too Many Requests',
    notes: 'Sets HttpOnly, Secure, SameSite=Lax refresh cookie; access token expires in 15 minutes.',
    requestExample: `{
  "grant_type": "oidc_exchange",
  "provider": "google_workspace",
  "authorization_code": "4/0AeaYSHC...redacted",
  "tenant_slug": "westview-unified"
}`,
    responseExample: `{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 900,
  "user": {
    "id": "usr_8f42b1c0",
    "role": "student",
    "tenant_id": "tnt_westview_01"
  }
}`,
  },
  {
    id: 'next-activity',
    method: 'GET',
    path: '/api/v1/learners/{learner_id}/next-activity',
    summary: 'Retrieve the optimal next adaptive lesson or problem based on BKT mastery, overrides, and spaced review.',
    rbacRoles: 'Student (self) · Teacher (assigned)',
    rateLimit: '120 req / min per user',
    authScheme: 'Bearer JWT (RS256)',
    statusCodes: '200 OK · 403 Forbidden · 404 Not Found',
    notes: 'Checks teacher overrides first, then Redis cached mastery state, then hybrid SQL + pgvector ranking.',
    requestExample: `GET /api/v1/learners/usr_8f42b1c0/next-activity?course_id=crs_alg1&objective_id=obj_3_2
Authorization: Bearer <jwt_token>
Accept: application/json`,
    responseExample: `{
  "activity_id": "act_9182e4",
  "objective_id": "obj_3_2",
  "difficulty_tier": "remedial",
  "selection_reason": "Mastery at 0.42 (< 0.50 threshold); targeting sign-flip misconception.",
  "content_payload": {
    "modality": "guided_practice",
    "prompt": "Solve for x: -3x + 4 <= 16",
    "hints": [
      "Subtract 4 from both sides first.",
      "Remember to reverse the inequality sign when dividing by a negative number."
    ]
  }
}`,
  },
  {
    id: 'submit-attempt',
    method: 'POST',
    path: '/api/v1/attempts',
    summary: 'Record a student interaction, run Bayesian Knowledge Tracing update, and return immediate feedback.',
    rbacRoles: 'Student (self)',
    rateLimit: '60 req / min per user',
    authScheme: 'Bearer JWT + Idempotency-Key Header',
    statusCodes: '201 Created · 409 Idempotency Conflict · 422 Validation Error',
    notes: 'Runs in a single PostgreSQL ACID transaction; p95 latency target under 200ms.',
    requestExample: `{
  "activity_id": "act_9182e4",
  "objective_id": "obj_3_2",
  "submitted_answer": "x >= -4",
  "hints_used": 1,
  "duration_ms": 28400
}`,
    responseExample: `{
  "attempt_id": "att_77c109",
  "is_correct": true,
  "feedback": "Correct. Dividing by -3 reverses <= to >=, giving x >= -4.",
  "prior_mastery": 0.4200,
  "updated_mastery": 0.6184,
  "next_difficulty_tier": "core",
  "next_activity_id": "act_9205b1"
}`,
  },
  {
    id: 'cohort-summary',
    method: 'GET',
    path: '/api/v1/classes/{class_id}/mastery-summary',
    summary: 'Fetch class-wide mastery matrix, distribution buckets, and top misconceptions for a teacher cohort.',
    rbacRoles: 'Teacher (assigned) · Admin',
    rateLimit: '60 req / min per user',
    authScheme: 'Bearer JWT (RS256)',
    statusCodes: '200 OK · 403 Forbidden · 404 Not Found',
    notes: 'Served strictly from PostgreSQL read replicas and refreshed materialized views.',
    requestExample: `GET /api/v1/classes/cls_math_10a/mastery-summary?unit_id=unit_03
Authorization: Bearer <jwt_token>`,
    responseExample: `{
  "class_id": "cls_math_10a",
  "students_count": 32,
  "tier_breakdown": { "remedial": 6, "core": 15, "stretch": 11 },
  "top_misconceptions": [
    { "code": "INEQ_SIGN_FLIP", "affected_students": 7 },
    { "code": "DISTRIBUTIVE_NEG", "affected_students": 4 }
  ],
  "computed_at": "2026-11-27T14:20:00Z"
}`,
  },
  {
    id: 'content-adapt',
    method: 'POST',
    path: '/api/v1/content/adapt',
    summary: 'Enqueue an asynchronous AI job to draft a reading-level or difficulty-adapted lesson variant.',
    rbacRoles: 'Teacher · Curriculum Lead',
    rateLimit: '15 req / min per tenant',
    authScheme: 'Bearer JWT (RS256)',
    statusCodes: '202 Accepted · 403 Policy Disabled · 429 Quota Exceeded',
    notes: 'Output is stored as pending_review; never exposed to learners until teacher approval.',
    requestExample: `{
  "source_item_id": "act_9205b1",
  "target_tier": "remedial",
  "reading_grade_level": 7,
  "include_worked_example": true
}`,
    responseExample: `{
  "job_id": "job_adapt_54e9a",
  "status": "queued",
  "estimated_seconds": 4,
  "poll_url": "/api/v1/jobs/job_adapt_54e9a"
}`,
  },
  {
    id: 'admin-audit',
    method: 'GET',
    path: '/api/v1/admin/audit-logs',
    summary: 'Retrieve immutable compliance and security audit records scoped to the administrator’s tenant.',
    rbacRoles: 'Administrator',
    rateLimit: '30 req / min per admin',
    authScheme: 'Bearer JWT (MFA Verified)',
    statusCodes: '200 OK · 403 Forbidden',
    notes: 'Queries monthly-partitioned append-only audit_logs table with cursor pagination.',
    requestExample: `GET /api/v1/admin/audit-logs?action=policy.update&limit=25
Authorization: Bearer <admin_mfa_jwt>`,
    responseExample: `{
  "items": [
    {
      "event_id": "evt_90381",
      "actor_id": "adm_04a2",
      "action": "policy.update",
      "resource": "tenant_policies:westview-unified",
      "timestamp_utc": "2026-11-27T13:05:12Z"
    }
  ],
  "next_cursor": "cur_20261127_90381"
}`,
  },
];

export const COMPARISON_TABLES: ComparisonTableData[] = [
  {
    id: 'backend',
    label: 'Backend Frameworks',
    subtitle: 'Why FastAPI was selected over Django, Flask, and Express.js for LearnAdapt AI',
    columns: ['Evaluation Criterion', 'FastAPI (Selected)', 'Django + DRF', 'Flask', 'Node.js / Express'],
    rows: [
      {
        criterion: 'Native Python AI/ML Fit',
        values: ['Native (NumPy, PyTorch, BKT)', 'Native Python ecosystem', 'Native Python ecosystem', 'Requires Python microservice bridge'],
      },
      {
        criterion: 'Async I/O Performance',
        values: ['Native ASGI (Uvicorn) high concurrency', 'Partial async; ORM mostly sync', 'WSGI default; limited async ergonomics', 'High async I/O via V8 event loop'],
      },
      {
        criterion: 'Schema Validation & Docs',
        values: ['Built-in Pydantic v2 + auto OpenAPI 3.1', 'Manual DRF serializers + extra plugins', 'Requires Marshmallow / third-party extensions', 'Requires Zod/Joi + manual OpenAPI'],
      },
      {
        criterion: 'Dependency Injection & RBAC',
        values: ['First-class Depends() graph', 'Middleware + class-based views', 'Global request context / decorators', 'Sequential middleware chains'],
      },
      {
        criterion: 'LearnAdapt AI Verdict',
        values: ['Optimal fit: async speed + Python ML + typed APIs', 'Strong admin, heavier monolith overhead', 'Too minimal; high boilerplate at scale', 'Great web layer, splits AI stack into 2 languages'],
      },
    ],
  },
  {
    id: 'database',
    label: 'Database Engines',
    subtitle: 'Why PostgreSQL with JSONB + pgvector outperforms NoSQL-only or basic SQL alternatives',
    columns: ['Evaluation Criterion', 'PostgreSQL 16 (Selected)', 'MongoDB', 'MySQL 8'],
    rows: [
      {
        criterion: 'Curriculum & Roster Integrity',
        values: ['Strict ACID, foreign keys, complex joins', 'Eventual / document refs; weak relational joins', 'Strong ACID and relational integrity'],
      },
      {
        criterion: 'Flexible Interactive Payloads',
        values: ['Binary JSONB with GIN indexing', 'Native BSON document model', 'JSON column; fewer index capabilities'],
      },
      {
        criterion: 'AI Semantic Vector Search',
        values: ['Built-in extension via pgvector (hybrid SQL)', 'Atlas Vector Search (vendor-coupled)', 'No mature native pgvector equivalent'],
      },
      {
        criterion: 'Multi-Tenant Isolation',
        values: ['Native Row-Level Security (RLS) policies', 'Application-layer filter enforcement only', 'Application-layer or separate schemas'],
      },
      {
        criterion: 'Cohort Analytics Performance',
        values: ['Window functions, CTEs, Materialized Views', 'Aggregation pipeline; slower relational joins', 'Good reads; weaker analytical extensions'],
      },
    ],
  },
  {
    id: 'security',
    label: 'Security Architecture',
    subtitle: 'Defense-in-depth controls protecting student PII, institutional tenants, and AI boundaries',
    columns: ['Security Domain', 'Control Mechanism', 'Implementation Layer', 'Compliance Objective'],
    rows: [
      {
        criterion: 'Authentication & Sessions',
        values: ['OIDC/SAML 2.0 SSO + RS256 JWT (15m TTL) + HttpOnly refresh', 'Edge Gateway & FastAPI Auth', 'Prevent session hijacking & credential reuse'],
      },
      {
        criterion: 'Authorization & Multi-Tenancy',
        values: ['FastAPI RBAC Depends() + PostgreSQL Row-Level Security (RLS)', 'FastAPI + PostgreSQL', 'Zero cross-school or cross-role data leakage'],
      },
      {
        criterion: 'Encryption & Key Hygiene',
        values: ['TLS 1.3 in transit · AES-256 at rest via Cloud KMS', 'CDN, DB, Object Storage', 'FERPA / GDPR safeguard for student records'],
      },
      {
        criterion: 'AI Privacy & Prompt Safety',
        values: ['PII tokenization proxy + syllabus grounding + teacher approval gate', 'FastAPI + AI Guardrail Worker', 'COPPA / FERPA compliance; zero unvetted AI output'],
      },
      {
        criterion: 'Abuse & Injection Defense',
        values: ['Redis token-bucket rate limits, Pydantic bounds, parameterized SQL', 'API Gateway + FastAPI', 'Mitigate OWASP API Top 10 & DoS bursts'],
      },
    ],
  },
  {
    id: 'scalability',
    label: 'Scalability Strategy',
    subtitle: 'Architectural levers ensuring smooth performance from 1 pilot school to 100,000+ learners',
    columns: ['System Bottleneck', 'Scaling Mechanism', 'Target Metric', 'Operational Trigger'],
    rows: [
      {
        criterion: 'Morning Bell Login & Quiz Bursts',
        values: ['Stateless FastAPI container HPA + CDN static edge delivery', '< 200 ms p95 API latency', 'Auto-scale when CPU > 65% or p95 > 180 ms'],
      },
      {
        criterion: 'High-Frequency Mastery Reads',
        values: ['Redis cluster caching hot learner mastery vectors (15m TTL)', '> 75% cache hit ratio', 'Cache-aside write-through on attempt commit'],
      },
      {
        criterion: 'PostgreSQL Connection Saturation',
        values: ['PgBouncer transaction pooling + term-based attempt partitioning', '5,000+ concurrent clients', 'Pool saturation > 70% active connections'],
      },
      {
        criterion: 'Heavy Teacher Cohort Dashboards',
        values: ['PostgreSQL Streaming Read Replicas + Materialized Views', '< 400 ms cohort matrix load', 'Route all analytics queries strictly to read pool'],
      },
      {
        criterion: 'LLM Content Generation Latency',
        values: ['Async Celery worker pools + Redis priority queues + circuit breaker', 'Zero API thread blocking', 'Scale workers when queue depth > 50 jobs'],
      },
    ],
  },
];

export const LIMITATIONS_AND_CHALLENGES: LimitationItem[] = [
  {
    id: 'LIM-01',
    domain: 'AI & Pedagogy',
    severity: 'High',
    title: 'Cold-Start Problem for New Students & New Curriculum Items',
    challenge:
      'Bayesian Knowledge Tracing and Item Response Theory rely on historical interaction telemetry. On day one, new students have no mastery history and newly authored questions lack calibrated difficulty or discrimination parameters.',
    impact:
      'Initial item selection can feel either too easy or discouragingly hard until sufficient attempts accumulate.',
    mitigation:
      'Deploy a concise 8-to-12 item branching diagnostic to bootstrap learner ability, assign teacher-estimated initial difficulty tiers to new items, and run automated weekly IRT parameter recalibration once an item reaches 100+ attempts.',
  },
  {
    id: 'LIM-02',
    domain: 'AI & Pedagogy',
    severity: 'High',
    title: 'Generative AI Hallucination & Pedagogical Misalignment',
    challenge:
      'Large Language Models can generate subtly flawed math steps, off-grade vocabulary, or hints that prematurely reveal answers instead of scaffolding productive struggle.',
    impact:
      'Erodes educator trust and risks teaching misconceptions directly to students.',
    mitigation:
      'Enforce a strict Human-in-the-Loop publishing gate: AI workers only create pending_review drafts grounded in curriculum standards via RAG/pgvector. Live student sessions exclusively serve teacher-approved items and deterministic misconception rules.',
  },
  {
    id: 'LIM-03',
    domain: 'Infrastructure',
    severity: 'High',
    title: 'Real-Time Inference Latency vs. Interactive Classroom UX Budget',
    challenge:
      'Calling large remote AI models synchronously on every quiz submission introduces 1.5–4.0 second delays, breaking learner flow during fast-paced practice sessions.',
    impact:
      'Students disengage or double-submit answers when feedback lags past 300ms.',
    mitigation:
      'Split inference into two tiers: run sub-2ms mathematical BKT/IRT scoring synchronously inside FastAPI for instant routing, and isolate slow generative AI tasks inside asynchronous Redis/Celery workers with cached pre-generated variants.',
  },
  {
    id: 'LIM-04',
    domain: 'Security & Privacy',
    severity: 'High',
    title: 'Student Data Privacy (FERPA / COPPA / GDPR) & Algorithmic Bias',
    challenge:
      'Adaptive platforms collect granular behavioral telemetry on minors. Sending raw student data to third-party AI APIs violates district privacy policies, and biased training distributions can systematically under-challenge certain student cohorts.',
    impact:
      'Legal non-compliance blocks institutional procurement and risks inequitable learning pathways.',
    mitigation:
      'Enforce pseudonymous UUID tokenization prior to all ML processing, apply PostgreSQL Row-Level Security per district, disallow third-party model training on student data, and run quarterly subgroup fairness audits on mastery routing rates.',
  },
  {
    id: 'LIM-05',
    domain: 'Infrastructure',
    severity: 'Medium',
    title: 'PostgreSQL Write Contention During Synchronized Exam Hours',
    challenge:
      'School schedules create steep, synchronized traffic spikes (e.g., 9:00 AM period start) where thousands of students submit attempts simultaneously while teachers refresh live cohort dashboards.',
    impact:
      'Lock contention and connection pool exhaustion can cause 503 timeouts during critical assessments.',
    mitigation:
      'Place PgBouncer transaction pooling in front of PostgreSQL, partition student_attempts by academic term, route all teacher analytics exclusively to streaming read replicas, and cache active learner mastery vectors in Redis.',
  },
  {
    id: 'LIM-06',
    domain: 'Infrastructure',
    severity: 'Medium',
    title: 'Low-Bandwidth Classrooms & Shared Device Constraints',
    challenge:
      'Many schools rely on older Chromebooks and congested Wi-Fi access points, causing heavy single-page bundles or intermittent packet loss to disrupt active assessments.',
    impact:
      'Lost student answers, duplicate submissions, and sluggish UI interactions.',
    mitigation:
      'Keep initial React bundles lean via route-level code splitting, persist in-progress answers in browser sessionStorage until acknowledged, and enforce Idempotency-Key headers on FastAPI attempt endpoints.',
  },
];

export const REFERENCES_LIST: ReferenceItem[] = [
  {
    id: 'REF-01',
    category: 'Core Listed Resource',
    title: 'React Official Documentation — Learn & Reference',
    organization: 'Meta Open Source / React Team',
    url: 'https://react.dev/learn',
    relevance:
      'Primary reference for component architecture, React Hooks (useState, useReducer, useMemo), concurrent rendering, Suspense code splitting, and accessible UI patterns.',
  },
  {
    id: 'REF-02',
    category: 'Core Listed Resource',
    title: 'FastAPI Official Tutorial — User Guide',
    organization: 'Tiangolo / FastAPI',
    url: 'https://fastapi.tiangolo.com/tutorial/',
    relevance:
      'Primary reference for ASGI async endpoints, Pydantic v2 validation, Dependency Injection (Depends), OAuth2/JWT security utilities, background tasks, and automatic OpenAPI generation.',
  },
  {
    id: 'REF-03',
    category: 'Core Listed Resource',
    title: 'PostgreSQL 16 Official Documentation',
    organization: 'PostgreSQL Global Development Group',
    url: 'https://www.postgresql.org/docs/current/',
    relevance:
      'Primary reference for ACID transactions, MVCC concurrency, JSONB & GIN indexing, Row-Level Security (RLS) multi-tenancy, table partitioning, and streaming replication.',
  },
  {
    id: 'REF-04',
    category: 'Backend & Data Standard',
    title: 'Pydantic v2 Validation & Serialization Docs',
    organization: 'Pydantic',
    url: 'https://docs.pydantic.dev/latest/',
    relevance:
      'Technical reference for runtime type enforcement, schema bounds checking, and strict JSON serialization inside FastAPI.',
  },
  {
    id: 'REF-05',
    category: 'Backend & Data Standard',
    title: 'pgvector — Open-Source Vector Similarity Search for Postgres',
    organization: 'pgvector Project',
    url: 'https://github.com/pgvector/pgvector',
    relevance:
      'Reference for storing curriculum content embeddings and executing hybrid SQL + cosine-similarity retrieval inside PostgreSQL.',
  },
  {
    id: 'REF-06',
    category: 'Backend & Data Standard',
    title: 'SQLAlchemy 2.0 Asynchronous I/O (asyncio) Documentation',
    organization: 'SQLAlchemy',
    url: 'https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html',
    relevance:
      'Reference for non-blocking database session pooling and transactional patterns connecting FastAPI to PostgreSQL via asyncpg.',
  },
  {
    id: 'REF-07',
    category: 'AI/ML & Security Research',
    title: 'OWASP API Security Top 10 (2023)',
    organization: 'OWASP Foundation',
    url: 'https://owasp.org/API-Security/',
    relevance:
      'Security benchmark governing Broken Object Level Authorization (BOLA), rate limiting, authentication hardening, and multi-tenant API defenses.',
  },
  {
    id: 'REF-08',
    category: 'AI/ML & Security Research',
    title: 'Corbett & Anderson (1994) — Knowledge Tracing: Modeling the Acquisition of Procedural Knowledge',
    organization: 'User Modeling and User-Adapted Interaction',
    url: 'https://link.springer.com/article/10.1007/BF01099821',
    relevance:
      'Foundational psychometric paper defining Bayesian Knowledge Tracing (BKT) mastery transition, slip, and guess parameters used in LearnAdapt AI’s real-time scoring engine.',
  },
];
