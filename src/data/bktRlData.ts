export interface ContractFieldRow {
  field: string;
  type: string;
  producer: string;
  description: string;
}

export interface HandoffPattern {
  id: string;
  title: string;
  recommendedFor: string;
  latency: string;
  transport: string;
  howItWorks: string;
  pros: string;
  tradeoff: string;
}

export interface IntegrationTestCase {
  id: string;
  name: string;
  category: 'Contract' | 'Routing' | 'Governance' | 'Closed-Loop RL';
  inputSummary: string;
  expectedAssertion: string;
}

export interface PythonModulePreview {
  filename: string;
  role: string;
  dependencies: string;
  code: string;
}

export const BKT_OUTPUT_FIELDS: ContractFieldRow[] = [
  {
    field: 'student_id / objective_id',
    type: 'str (UUID)',
    producer: 'BKT Module',
    description: 'Pseudonymous learner and syllabus objective identifiers (zero PII).',
  },
  {
    field: 'prior_mastery / updated_mastery',
    type: 'float [0.01, 0.99]',
    producer: 'BKT Module',
    description: 'Bayesian posterior mastery probability P(L_n) before and after the attempt.',
  },
  {
    field: 'mastery_delta',
    type: 'float [-0.98, +0.98]',
    producer: 'BKT Module',
    description: 'Change in mastery probability; primary reward signal for RL policy updates.',
  },
  {
    field: 'mastery_uncertainty',
    type: 'float [0.00, 1.00]',
    producer: 'BKT Module',
    description: 'Binary Shannon entropy H(p); peaks at 0.50 to signal high diagnostic uncertainty.',
  },
  {
    field: 'difficulty_tier',
    type: '"remedial" | "core" | "stretch"',
    producer: 'BKT Module',
    description: 'Thresholded pedagogical tier (<0.50 remedial, 0.50–0.84 core, >=0.85 stretch).',
  },
  {
    field: 'consecutive_errors / hint_ratio',
    type: 'int / float',
    producer: 'BKT Module',
    description: 'Recent failure streak and hints-per-attempt ratio capturing struggle & scaffolding dependency.',
  },
  {
    field: 'needs_remediation',
    type: 'bool',
    producer: 'BKT Module',
    description: 'Flag set when updated_mastery < 0.45 or consecutive_errors >= 2.',
  },
  {
    field: 'schema_version / timestamp_utc',
    type: 'str (SemVer / ISO-8601)',
    producer: 'BKT Module',
    description: 'Contract version guard preventing breaking drift between separate Python files.',
  },
];

export const RL_OUTPUT_FIELDS: ContractFieldRow[] = [
  {
    field: 'recommended_activity_id',
    type: 'str (UUID)',
    producer: 'RL Module',
    description: 'Selected teacher-approved activity from the PostgreSQL candidate pool.',
  },
  {
    field: 'recommended_modality',
    type: 'ActivityModality',
    producer: 'RL Module',
    description: 'Chosen instructional format: concept_video, worked_example, guided_practice, core_drill, stretch_problem, or spaced_review.',
  },
  {
    field: 'target_difficulty_tier',
    type: '"remedial" | "core" | "stretch"',
    producer: 'RL Module',
    description: 'Final difficulty tier after applying RL Q-values and any active teacher override.',
  },
  {
    field: 'rl_state_key',
    type: 'str',
    producer: 'RL Module',
    description: 'Discrete RL state bucket (e.g. "low|struggling|hint_heavy") logged for closed-loop Q-updates.',
  },
  {
    field: 'selection_mode',
    type: '"exploit" | "explore" | "teacher_override"',
    producer: 'RL Module',
    description: 'Explicit provenance indicating greedy Q-selection, epsilon exploration, or teacher override.',
  },
  {
    field: 'q_value_scores / confidence',
    type: 'dict[str, float] / float',
    producer: 'RL Module',
    description: 'Ranked Q-scores across eligible candidates and normalized policy confidence for auditability.',
  },
  {
    field: 'rationale',
    type: 'str',
    producer: 'RL Module',
    description: 'Plain-language explanation surfaced to students and teachers describing why this item was chosen.',
  },
];

export const HANDOFF_PATTERNS: HandoffPattern[] = [
  {
    id: 'in-process',
    title: 'Option A: In-Process Typed Contract Handoff (Recommended for Phase 1)',
    recommendedFor: 'MVP & Classroom Hot Path (< 200 ms p95)',
    latency: '1 – 3 ms total',
    transport: 'Python dataclass / Pydantic object inside FastAPI route',
    howItWorks:
      'FastAPI invokes BKTEngine.evaluate_attempt(), persists BKTKnowledgeState to PostgreSQL + Redis, and immediately passes that immutable contract object into RLActivityRecommender.recommend() within the same async worker.',
    pros: 'Zero network hop overhead, simplest debugging, strict type checking, and trivial fallback if RL raises an error.',
    tradeoff: 'Both Python modules deploy in the same FastAPI container image (still strictly separated by file and contract).',
  },
  {
    id: 'redis-http',
    title: 'Option B: Redis State Cache + Independent RL Service (Phase 2 Scale)',
    recommendedFor: 'Independent ML Team & GPU / Deep-RL Scaling',
    latency: '12 – 28 ms',
    transport: 'JSON via BKTKnowledgeState.to_dict() / .from_dict() over HTTP/gRPC + Redis',
    howItWorks:
      'BKT writes serialized JSON to Redis (key mastery:{student}:{objective}) and PostgreSQL. The RL service reads the JSON state via internal RPC or subscribes to a Redis Stream and returns RLRecommendationOutput JSON.',
    pros: 'Allows BKT and RL teams to release, scale, and upgrade dependencies (e.g. PyTorch) independently without redeploying FastAPI.',
    tradeoff: 'Requires contract version checks (schema_version), timeout budgets, and circuit-breaker fallback to rule-based BKT tiers.',
  },
  {
    id: 'async-reward',
    title: 'Option C: Async Closed-Loop Reward Queue (Policy Learning Path)',
    recommendedFor: 'Continuous Offline/Online RL Policy Improvement',
    latency: '0 ms on student request (async worker)',
    transport: 'Celery / Redis queue carrying RLRewardFeedback',
    howItWorks:
      'Live student requests never wait for RL model weight updates. When attempt t+1 completes, FastAPI emits (prev_state_key, action_modality, next_knowledge_state) to Redis so a background worker computes reward R_t and updates Q-values safely.',
    pros: 'Eliminates write-lock contention on Q-tables during exam bursts and enables shadow-mode replay auditing before promoting new policies.',
    tradeoff: 'Policy weight updates lag real-time interactions by a few seconds or nightly batch windows.',
  },
];

export const INTEGRATION_TEST_CASES: IntegrationTestCase[] = [
  {
    id: 'TC-01',
    name: 'JSON Contract Round-Trip Compatibility',
    category: 'Contract',
    inputSummary: 'BKT evaluates failed attempt (prior=0.40, streak=1, hints=1) → serialize to JSON → hydrate inside RL.',
    expectedAssertion: 'BKTKnowledgeState.from_dict() preserves mastery & needs_remediation=True; RL selects remedial worked_example.',
  },
  {
    id: 'TC-02',
    name: 'High-Mastery Progression to Stretch Challenge',
    category: 'Routing',
    inputSummary: 'BKT evaluates unassisted correct answer (prior=0.80, streak=0) → RL ranks 6 candidate activities.',
    expectedAssertion: 'Updated mastery >= 0.85; RL enters high|stable|independent state and recommends stretch_problem.',
  },
  {
    id: 'TC-03',
    name: 'Teacher Override Strict Precedence',
    category: 'Governance',
    inputSummary: 'High-mastery learner (0.85) with teacher_override_tier="remedial" passed in RLRecommendationInput.',
    expectedAssertion: 'RL disables exploration, returns selection_mode="teacher_override", and restricts output to remedial tier.',
  },
  {
    id: 'TC-04',
    name: 'Closed-Loop TD Q-Value Learning from BKT Delta',
    category: 'Closed-Loop RL',
    inputSummary: 'Student completes RL-recommended worked_example and answers next item correctly (+mastery_delta).',
    expectedAssertion: 'RL compute_reward() returns positive R_t > 0 and Q(s, worked_example) increases strictly after update_policy().',
  },
];

export const PYTHON_MODULE_PREVIEWS: PythonModulePreview[] = [
  {
    filename: 'python_modules/contracts.py',
    role: 'Shared Versioned Data Contracts (Zero Logic, Pure Schema)',
    dependencies: 'Python 3.10+ standard library only (dataclasses, typing, datetime)',
    code: `@dataclass(frozen=True)
class BKTKnowledgeState:
    """Standardized output from BKT and primary knowledge input to the RL module."""
    student_id: str
    objective_id: str
    prior_mastery: float
    updated_mastery: float
    mastery_delta: float
    mastery_uncertainty: float
    difficulty_tier: DifficultyTier
    attempts_count: int
    consecutive_errors: int
    hint_ratio: float
    last_response_time_ms: int
    needs_remediation: bool
    schema_version: str = "1.0.0"

@dataclass(frozen=True)
class RLRecommendationInput:
    knowledge_state: BKTKnowledgeState
    candidate_activities: List[ActivityCandidate]
    recent_activity_ids: List[str] = field(default_factory=list)
    teacher_override_tier: Optional[DifficultyTier] = None

@dataclass(frozen=True)
class RLRecommendationOutput:
    student_id: str
    objective_id: str
    recommended_activity_id: str
    recommended_title: str
    recommended_modality: ActivityModality
    target_difficulty_tier: DifficultyTier
    rl_state_key: str
    selection_mode: SelectionMode
    confidence: float
    q_value_scores: Dict[str, float]
    rationale: str`,
  },
  {
    filename: 'python_modules/bkt_module.py',
    role: 'Standalone Bayesian Knowledge Tracing Engine (Zero Import of RL)',
    dependencies: 'Imports only contracts.py + math',
    code: `class BKTEngine:
    def evaluate_attempt(self, attempt: StudentAttemptInput) -> BKTKnowledgeState:
        attempt.validate()
        prior = attempt.prior_mastery
        effective_guess = min(
            0.78, self.params.p_guess + (attempt.hints_used * self.params.hint_guess_step)
        )

        if attempt.is_correct:
            num = prior * (1.0 - self.params.p_slip)
            den = num + (1.0 - prior) * effective_guess
        else:
            num = prior * self.params.p_slip
            den = num + (1.0 - prior) * (1.0 - effective_guess)

        posterior = num / max(den, 1e-9)
        updated = round(min(max(posterior + (1.0 - posterior) * self.params.p_transit, 0.01), 0.99), 4)
        next_streak = 0 if attempt.is_correct else attempt.consecutive_errors + 1

        return BKTKnowledgeState(
            student_id=attempt.student_id,
            objective_id=attempt.objective_id,
            prior_mastery=round(prior, 4),
            updated_mastery=updated,
            mastery_delta=round(updated - prior, 4),
            mastery_uncertainty=self._binary_entropy(updated),
            difficulty_tier=self._classify_tier(updated),
            attempts_count=attempt.attempts_count + 1,
            consecutive_errors=next_streak,
            hint_ratio=round((attempt.total_hints_in_objective + attempt.hints_used) / (attempt.attempts_count + 1), 4),
            last_response_time_ms=attempt.response_time_ms,
            needs_remediation=(updated < 0.45 or next_streak >= 2),
        )`,
  },
  {
    filename: 'python_modules/rl_module.py',
    role: 'Standalone Q-Learning Activity Recommender (Zero Import of BKT)',
    dependencies: 'Imports only contracts.py + random',
    code: `class RLActivityRecommender:
    @staticmethod
    def encode_state(state: BKTKnowledgeState) -> str:
        mastery_band = "low" if state.updated_mastery < 0.45 else "mid" if state.updated_mastery < 0.80 else "high"
        streak_band = "struggling" if state.consecutive_errors >= 2 else "stable"
        hint_band = "hint_heavy" if state.hint_ratio >= 0.75 else "independent"
        return f"{mastery_band}|{streak_band}|{hint_band}"

    def recommend(self, request: RLRecommendationInput) -> RLRecommendationOutput:
        bkt = request.knowledge_state
        state_key = self.encode_state(bkt)
        q_map = self.get_q_values(state_key)
        eligible, override_applied = self._filter_candidates(
            request.candidate_activities, request.recent_activity_ids,
            request.teacher_override_tier, bkt.updated_mastery
        )
        scored = sorted(
            [(c, round(q_map.get(c.modality, 0.5) + (0.08 if c.difficulty_tier == bkt.difficulty_tier else 0.0), 4))
             for c in eligible],
            key=lambda pair: pair[1], reverse=True,
        )
        chosen, chosen_score = scored[0]  # + epsilon-greedy when override_applied is False
        return RLRecommendationOutput(..., recommended_activity_id=chosen.activity_id, rl_state_key=state_key)

    def update_policy(self, feedback: RLRewardFeedback) -> float:
        reward = self.compute_reward(feedback)
        prev_q = self.get_q_values(feedback.prev_state_key)[feedback.action_modality]
        max_next_q = max(self.get_q_values(self.encode_state(feedback.next_knowledge_state)).values())
        td_target = reward + self.config.discount_factor * max_next_q
        self.get_q_values(feedback.prev_state_key)[feedback.action_modality] = round(
            prev_q + self.config.learning_rate * (td_target - prev_q), 4
        )
        return reward`,
  },
  {
    filename: 'python_modules/test_bkt_rl_integration.py',
    role: 'End-to-End Integration & Compatibility Test Suite (4 Passing Tests)',
    dependencies: 'Imports contracts.py, bkt_module.py, rl_module.py + unittest',
    code: `# Run locally with:
# python3 -m unittest python_modules/test_bkt_rl_integration.py -v

class TestBKTRLIntegration(unittest.TestCase):
    def test_json_contract_roundtrip_between_bkt_and_rl(self):
        bkt_output = self.bkt.evaluate_attempt(attempt)
        wire_payload = json.dumps(bkt_output.to_dict())
        hydrated_state = BKTKnowledgeState.from_dict(json.loads(wire_payload))
        rec = self.rl.recommend(RLRecommendationInput(hydrated_state, SAMPLE_CATALOG))
        self.assertEqual(rec.recommended_modality, "worked_example")

    def test_closed_loop_q_policy_updates_from_bkt_reward(self):
        reward = self.rl.update_policy(RLRewardFeedback(...))
        self.assertGreater(reward, 0.0)
        self.assertGreater(q_after, q_before)`,
  },
];
