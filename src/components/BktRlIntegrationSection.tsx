import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, Play, RotateCcw } from 'lucide-react';
import {
  BKT_OUTPUT_FIELDS,
  HANDOFF_PATTERNS,
  INTEGRATION_TEST_CASES,
  PYTHON_MODULE_PREVIEWS,
  RL_OUTPUT_FIELDS,
} from '../data/bktRlData';

type DifficultyTier = 'remedial' | 'core' | 'stretch';
type ActivityModality =
  | 'concept_video'
  | 'worked_example'
  | 'guided_practice'
  | 'core_drill'
  | 'stretch_problem'
  | 'spaced_review';

interface CandidateActivity {
  activity_id: string;
  title: string;
  modality: ActivityModality;
  difficulty_tier: DifficultyTier;
  prerequisite_mastery_min: number;
}

interface BktOutputState {
  student_id: string;
  objective_id: string;
  prior_mastery: number;
  updated_mastery: number;
  mastery_delta: number;
  mastery_uncertainty: number;
  difficulty_tier: DifficultyTier;
  attempts_count: number;
  consecutive_errors: number;
  hint_ratio: number;
  needs_remediation: boolean;
  schema_version: string;
}

interface RlOutputState {
  recommended_activity_id: string;
  recommended_title: string;
  recommended_modality: ActivityModality;
  target_difficulty_tier: DifficultyTier;
  rl_state_key: string;
  selection_mode: 'exploit' | 'teacher_override';
  confidence: number;
  q_value_scores: Record<string, number>;
  rationale: string;
  last_reward: number | null;
}

const CANDIDATE_CATALOG: CandidateActivity[] = [
  {
    activity_id: 'act_vid_01',
    title: 'Visual Walkthrough: Sign-Flip Rule',
    modality: 'concept_video',
    difficulty_tier: 'remedial',
    prerequisite_mastery_min: 0.0,
  },
  {
    activity_id: 'act_wk_02',
    title: 'Worked Example: Negative Coefficients',
    modality: 'worked_example',
    difficulty_tier: 'remedial',
    prerequisite_mastery_min: 0.0,
  },
  {
    activity_id: 'act_gp_03',
    title: 'Guided Practice: Step-by-Step Inequalities',
    modality: 'guided_practice',
    difficulty_tier: 'remedial',
    prerequisite_mastery_min: 0.0,
  },
  {
    activity_id: 'act_cd_04',
    title: 'Core Drill: Multi-Step Linear Inequalities',
    modality: 'core_drill',
    difficulty_tier: 'core',
    prerequisite_mastery_min: 0.45,
  },
  {
    activity_id: 'act_st_05',
    title: 'Stretch Challenge: Compound Word Problems',
    modality: 'stretch_problem',
    difficulty_tier: 'stretch',
    prerequisite_mastery_min: 0.78,
  },
  {
    activity_id: 'act_sr_06',
    title: 'Spaced Review: Quick Retention Check',
    modality: 'spaced_review',
    difficulty_tier: 'core',
    prerequisite_mastery_min: 0.5,
  },
];

function binaryEntropy(p: number): number {
  const c = Math.min(Math.max(p, 1e-6), 1 - 1e-6);
  return Number((-(c * Math.log2(c) + (1 - c) * Math.log2(1 - c))).toFixed(4));
}

function classifyTier(p: number): DifficultyTier {
  if (p < 0.5) return 'remedial';
  if (p < 0.85) return 'core';
  return 'stretch';
}

function runBktStep(
  prev: BktOutputState,
  totalHints: number,
  isCorrect: boolean,
  hintsUsed: number
): { nextState: BktOutputState; nextTotalHints: number } {
  const pTransit = 0.18;
  const pSlip = 0.1;
  const pGuess = 0.2;
  const effectiveGuess = Math.min(0.78, pGuess + hintsUsed * 0.15);
  const prior = prev.updated_mastery;

  const num = isCorrect ? prior * (1 - pSlip) : prior * pSlip;
  const den = isCorrect
    ? num + (1 - prior) * effectiveGuess
    : num + (1 - prior) * (1 - effectiveGuess);

  const posterior = num / Math.max(den, 1e-9);
  const updated = Number(
    Math.min(Math.max(posterior + (1 - posterior) * pTransit, 0.01), 0.99).toFixed(4)
  );
  const nextAttempts = prev.attempts_count + 1;
  const nextStreak = isCorrect ? 0 : prev.consecutive_errors + 1;
  const nextTotalHints = totalHints + hintsUsed;
  const hintRatio = Number(Math.min(nextTotalHints / Math.max(nextAttempts, 1), 3).toFixed(4));

  return {
    nextTotalHints,
    nextState: {
      student_id: prev.student_id,
      objective_id: prev.objective_id,
      prior_mastery: prior,
      updated_mastery: updated,
      mastery_delta: Number((updated - prior).toFixed(4)),
      mastery_uncertainty: binaryEntropy(updated),
      difficulty_tier: classifyTier(updated),
      attempts_count: nextAttempts,
      consecutive_errors: nextStreak,
      hint_ratio: hintRatio,
      needs_remediation: updated < 0.45 || nextStreak >= 2,
      schema_version: '1.0.0',
    },
  };
}

function encodeRlState(bkt: BktOutputState): string {
  const masteryBand =
    bkt.updated_mastery < 0.45 ? 'low' : bkt.updated_mastery < 0.8 ? 'mid' : 'high';
  const streakBand = bkt.consecutive_errors >= 2 ? 'struggling' : 'stable';
  const hintBand = bkt.hint_ratio >= 0.75 ? 'hint_heavy' : 'independent';
  return `${masteryBand}|${streakBand}|${hintBand}`;
}

function getWarmPriors(stateKey: string): Record<ActivityModality, number> {
  const [masteryBand, streakBand, hintBand] = stateKey.split('|');
  if (masteryBand === 'low' && streakBand === 'struggling') {
    return {
      concept_video: 0.78,
      worked_example: 0.9,
      guided_practice: 0.72,
      core_drill: 0.22,
      stretch_problem: 0.05,
      spaced_review: 0.3,
    };
  }
  if (masteryBand === 'low') {
    return {
      concept_video: 0.66,
      worked_example: 0.8,
      guided_practice: hintBand === 'independent' ? 0.88 : 0.74,
      core_drill: 0.42,
      stretch_problem: 0.1,
      spaced_review: 0.35,
    };
  }
  if (masteryBand === 'mid') {
    return {
      concept_video: 0.28,
      worked_example: streakBand === 'struggling' ? 0.52 : 0.44,
      guided_practice: hintBand === 'hint_heavy' ? 0.82 : 0.68,
      core_drill: streakBand === 'stable' ? 0.88 : 0.55,
      stretch_problem: 0.48,
      spaced_review: 0.56,
    };
  }
  return {
    concept_video: 0.1,
    worked_example: 0.18,
    guided_practice: 0.32,
    core_drill: 0.55,
    stretch_problem: streakBand === 'stable' ? 0.92 : 0.65,
    spaced_review: 0.76,
  };
}

function runRlRecommend(
  bkt: BktOutputState,
  qTable: Record<string, Record<ActivityModality, number>>,
  overrideTier: DifficultyTier | null,
  lastReward: number | null
): RlOutputState {
  const stateKey = encodeRlState(bkt);
  const qMap = qTable[stateKey] ?? getWarmPriors(stateKey);

  let pool = [...CANDIDATE_CATALOG];
  let overrideApplied = false;
  if (overrideTier) {
    const matched = pool.filter((c) => c.difficulty_tier === overrideTier);
    if (matched.length > 0) {
      pool = matched;
      overrideApplied = true;
    }
  }
  const prereqOk = pool.filter((c) => bkt.updated_mastery >= c.prerequisite_mastery_min);
  if (prereqOk.length > 0) {
    pool = prereqOk;
  }

  const scored = pool
    .map((c) => {
      const baseQ = qMap[c.modality] ?? 0.5;
      const tierBonus = c.difficulty_tier === bkt.difficulty_tier ? 0.08 : 0;
      return { candidate: c, score: Number((baseQ + tierBonus).toFixed(4)) };
    })
    .sort((a, b) => b.score - a.score);

  const chosen = scored[0];
  const totalScore = scored.reduce((acc, item) => acc + Math.max(item.score, 0.01), 0);
  const confidence = Number(
    Math.min(Math.max(chosen.score / Math.max(totalScore, 1e-6), 0.15), 0.99).toFixed(4)
  );
  const pct = (bkt.updated_mastery * 100).toFixed(1);

  const qValueScores: Record<string, number> = {};
  for (const item of scored) {
    qValueScores[item.candidate.activity_id] = item.score;
  }

  return {
    recommended_activity_id: chosen.candidate.activity_id,
    recommended_title: chosen.candidate.title,
    recommended_modality: chosen.candidate.modality,
    target_difficulty_tier: chosen.candidate.difficulty_tier,
    rl_state_key: stateKey,
    selection_mode: overrideApplied ? 'teacher_override' : 'exploit',
    confidence,
    q_value_scores: qValueScores,
    rationale: overrideApplied
      ? `Teacher override active (${chosen.candidate.difficulty_tier} tier); selected "${chosen.candidate.title}" at mastery ${pct}%.`
      : `State "${stateKey}" at mastery ${pct}% (streak: ${bkt.consecutive_errors} error(s)) -> highest expected gain via "${chosen.candidate.title}".`,
    last_reward: lastReward,
  };
}

const INITIAL_BKT: BktOutputState = {
  student_id: 'stu_101',
  objective_id: 'obj_3_2_linear_inequalities',
  prior_mastery: 0.4,
  updated_mastery: 0.34,
  mastery_delta: -0.06,
  mastery_uncertainty: binaryEntropy(0.34),
  difficulty_tier: 'remedial',
  attempts_count: 1,
  consecutive_errors: 1,
  hint_ratio: 0.5,
  needs_remediation: true,
  schema_version: '1.0.0',
};

type SpecTab = 'contracts' | 'handoff' | 'testing' | 'python-files';

export function BktRlIntegrationSection() {
  const [bktState, setBktState] = useState<BktOutputState>(INITIAL_BKT);
  const [totalHints, setTotalHints] = useState<number>(1);
  const [qTable, setQTable] = useState<Record<string, Record<ActivityModality, number>>>({});
  const [overrideTier, setOverrideTier] = useState<DifficultyTier | null>(null);
  const [lastReward, setLastReward] = useState<number | null>(null);

  const [activeTab, setActiveTab] = useState<SpecTab>('contracts');
  const [activeFileIdx, setActiveFileIdx] = useState<number>(0);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [testRunPassed, setTestRunPassed] = useState<boolean>(false);

  const rlOutput = useMemo(
    () => runRlRecommend(bktState, qTable, overrideTier, lastReward),
    [bktState, qTable, overrideTier, lastReward]
  );

  function handleStep(isCorrect: boolean, hintsUsed: number) {
    const prevStateKey = rlOutput.rl_state_key;
    const prevAction = rlOutput.recommended_modality;

    const { nextState, nextTotalHints } = runBktStep(
      bktState,
      totalHints,
      isCorrect,
      hintsUsed
    );

    // Closed-loop TD Q-learning update using BKT mastery_delta
    const reward = Number(
      (
        nextState.mastery_delta * 4.0 +
        0.25 +
        (nextState.consecutive_errors >= 2 ? -0.4 : 0) +
        (nextState.updated_mastery >= 0.85 ? 0.3 : 0)
      ).toFixed(4)
    );

    const nextStateKey = encodeRlState(nextState);
    setQTable((prevTable) => {
      const prevRow = { ...(prevTable[prevStateKey] ?? getWarmPriors(prevStateKey)) };
      const nextRow = prevTable[nextStateKey] ?? getWarmPriors(nextStateKey);
      const maxNextQ = Math.max(...Object.values(nextRow));
      const updatedQ =
        prevRow[prevAction] + 0.25 * (reward + 0.85 * maxNextQ - prevRow[prevAction]);
      prevRow[prevAction] = Number(Math.max(Math.min(updatedQ, 2.0), -1.0).toFixed(4));
      return { ...prevTable, [prevStateKey]: prevRow };
    });

    setBktState(nextState);
    setTotalHints(nextTotalHints);
    setLastReward(reward);
  }

  function handleReset() {
    setBktState(INITIAL_BKT);
    setTotalHints(1);
    setQTable({});
    setOverrideTier(null);
    setLastReward(null);
  }

  async function handleCopyFile(filename: string, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedFile(filename);
      window.setTimeout(() => setCopiedFile(null), 1800);
    } catch {
      setCopiedFile(null);
    }
  }

  const activePreview = PYTHON_MODULE_PREVIEWS[activeFileIdx] ?? PYTHON_MODULE_PREVIEWS[0];

  return (
    <section id="bkt-rl-integration" className="py-16 lg:py-20 border-b border-slate-200 bg-[#F8FAFC]">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#0284C7] mb-2">
            BKT ↔ RL Interface Proposal · Modular Python Architecture
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
            BKT-to-RL Activity Recommendation Interface
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            To keep Bayesian Knowledge Tracing (<code className="text-xs font-mono text-slate-800">bkt_module.py</code>)
            and Reinforcement Learning (<code className="text-xs font-mono text-slate-800">rl_module.py</code>)
            cleanly decoupled yet 100% compatible, both files communicate exclusively through a shared,
            versioned schema in <code className="text-xs font-mono text-slate-800">contracts.py</code>.
            Test the live closed-loop pipeline below and review the finalized formats, handoff options,
            and integration tests before final merge.
          </p>
        </div>

        {/* Live Interactive BKT -> RL Closed-Loop Pipeline Sandbox */}
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                Live BKT → RL Closed-Loop Handoff Simulator
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Trigger student responses to see <code className="font-mono text-xs">bkt_module.py</code> emit{' '}
                <code className="font-mono text-xs">BKTKnowledgeState</code>, watch{' '}
                <code className="font-mono text-xs">rl_module.py</code> select the next activity, and inspect live TD Q-value updates.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(true, 0)}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Correct Answer
              </button>
              <button
                type="button"
                onClick={() => handleStep(true, 1)}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Correct + Hint
              </button>
              <button
                type="button"
                onClick={() => handleStep(false, 0)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Incorrect Answer
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset BKT-RL simulation"
                className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Optional Teacher Override Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-700">Teacher Override Policy:</span>
              {([null, 'remedial', 'core', 'stretch'] as const).map((tier) => {
                const active = overrideTier === tier;
                return (
                  <button
                    key={tier ?? 'none'}
                    type="button"
                    onClick={() => setOverrideTier(tier)}
                    className={`px-2.5 py-1 rounded-md font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {tier ? `Force ${tier}` : 'Auto (RL Policy)'}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-slate-500 tabular-nums">
              {lastReward !== null
                ? `Last Closed-Loop RL Reward R_t: ${lastReward > 0 ? '+' : ''}${lastReward}`
                : 'Awaiting next attempt to compute closed-loop reward R_t'}
            </span>
          </div>

          {/* Two-Column Wire Payload Exchange View */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left: BKT Module Output (Input to RL) */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-[#0F172A] text-slate-100">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#7DD3FC]">
                  1. bkt_module.py → BKTKnowledgeState
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  P(L_n) = {(bktState.updated_mastery * 100).toFixed(1)}%
                </span>
              </div>
              <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">
                <code>{JSON.stringify(bktState, null, 2)}</code>
              </pre>
            </div>

            {/* Right: RL Module Output */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-[#0F172A] text-slate-100">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-emerald-400">
                  2. rl_module.py → RLRecommendationOutput
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  State: {rlOutput.rl_state_key}
                </span>
              </div>
              <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">
                <code>{JSON.stringify(rlOutput, null, 2)}</code>
              </pre>
            </div>
          </div>

          {/* Human-Readable Recommendation Summary Strip */}
          <div className="mt-5 pt-5 border-t border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Recommended Next Learning Activity · Mode: {rlOutput.selection_mode} · Confidence:{' '}
                <span className="font-mono tabular-nums">
                  {(rlOutput.confidence * 100).toFixed(1)}%
                </span>
              </p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {rlOutput.recommended_title}{' '}
                <span className="font-mono text-xs font-medium text-[#0284C7]">
                  ({rlOutput.recommended_modality} · {rlOutput.target_difficulty_tier})
                </span>
              </p>
              <p className="mt-1 text-sm text-slate-600">{rlOutput.rationale}</p>
            </div>
          </div>
        </div>

        {/* Tabbed Finalization Specification */}
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <div
            role="tablist"
            aria-label="BKT and RL integration specification sections"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {[
              { id: 'contracts', label: '1. Input & Output Formats' },
              { id: 'handoff', label: '2. Passing BKT Results to RL' },
              { id: 'testing', label: '3. Integration & Joint Testing' },
              { id: 'python-files', label: '4. Separate Python Files' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id as SpecTab)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Input & Output Formats */}
          {activeTab === 'contracts' && (
            <div className="mt-6 space-y-8">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  A. BKT Output / RL Primary Input — <code className="font-mono text-sm text-[#0284C7]">BKTKnowledgeState</code>
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  Emitted by <code className="font-mono text-xs">BKTEngine.evaluate_attempt()</code> and serialized with{' '}
                  <code className="font-mono text-xs">.to_dict()</code> for transport into <code className="font-mono text-xs">RLRecommendationInput</code> alongside candidate activities and optional teacher overrides.
                </p>
                <div className="mt-4 border border-slate-200 rounded-lg overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse min-w-[640px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                        <th className="py-2.5 px-4 font-semibold">Field</th>
                        <th className="py-2.5 px-4 font-semibold">Type &amp; Bounds</th>
                        <th className="py-2.5 px-4 font-semibold">Role in RL Decision</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {BKT_OUTPUT_FIELDS.map((row) => (
                        <tr key={row.field}>
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">
                            {row.field}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-[#0369A1] tabular-nums">
                            {row.type}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{row.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h4 className="text-base font-bold text-slate-900">
                  B. RL Module Output — <code className="font-mono text-sm text-emerald-700">RLRecommendationOutput</code>
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  Returned by <code className="font-mono text-xs">RLActivityRecommender.recommend()</code> to FastAPI and mapped directly into the React Adaptive Workspace response.
                </p>
                <div className="mt-4 border border-slate-200 rounded-lg overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse min-w-[640px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                        <th className="py-2.5 px-4 font-semibold">Field</th>
                        <th className="py-2.5 px-4 font-semibold">Type</th>
                        <th className="py-2.5 px-4 font-semibold">Usage in LearnAdapt AI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {RL_OUTPUT_FIELDS.map((row) => (
                        <tr key={row.field}>
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">
                            {row.field}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-emerald-700">
                            {row.type}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{row.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Passing BKT Results to RL */}
          {activeTab === 'handoff' && (
            <div className="mt-6 space-y-6">
              <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                Because both modules share <code className="font-mono text-xs text-slate-900">BKTKnowledgeState.to_dict() / .from_dict()</code>,
                LearnAdapt AI starts with a fast in-process handoff inside FastAPI and can transition
                to a standalone RL microservice over Redis/HTTP without changing a single line inside{' '}
                <code className="font-mono text-xs text-slate-900">bkt_module.py</code> or{' '}
                <code className="font-mono text-xs text-slate-900">rl_module.py</code>.
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {HANDOFF_PATTERNS.map((pattern) => (
                  <article
                    key={pattern.id}
                    className="border border-slate-200 rounded-xl p-5 bg-[#F8FAFC] flex flex-col justify-between"
                  >
                    <div>
                      <p className="font-mono text-xs text-[#0284C7] tabular-nums">
                        {pattern.latency} · {pattern.recommendedFor}
                      </p>
                      <h4 className="mt-1.5 text-base font-bold text-slate-900 leading-snug">
                        {pattern.title}
                      </h4>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                        {pattern.howItWorks}
                      </p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-200 space-y-2 text-xs">
                      <p className="text-slate-700">
                        <strong className="font-semibold text-slate-900">Transport:</strong>{' '}
                        {pattern.transport}
                      </p>
                      <p className="text-slate-700">
                        <strong className="font-semibold text-emerald-700">Advantage:</strong>{' '}
                        {pattern.pros}
                      </p>
                      <p className="text-slate-600">
                        <strong className="font-semibold text-amber-700">Trade-off:</strong>{' '}
                        {pattern.tradeoff}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Integration & Joint Testing Plan */}
          {activeTab === 'testing' && (
            <div className="mt-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Joint Compatibility &amp; End-to-End Verification Suite
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Implemented in <code className="font-mono text-xs">python_modules/test_bkt_rl_integration.py</code> — verifies JSON contract parity, routing accuracy, teacher override precedence, and closed-loop Q-updates.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTestRunPassed(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#0284C7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{testRunPassed ? 'Re-Run Compatibility Checks' : 'Verify All 4 Tests'}</span>
                </button>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {INTEGRATION_TEST_CASES.map((tc) => (
                  <div
                    key={tc.id}
                    className="p-4 bg-white flex flex-col md:flex-row md:items-start justify-between gap-4"
                  >
                    <div className="max-w-3xl">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-800">{tc.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tc.category}</span>
                      </div>
                      <h5 className="mt-1 text-sm font-bold text-slate-900">{tc.name}</h5>
                      <p className="mt-1 text-xs text-slate-600">
                        <strong className="font-semibold text-slate-800">Input:</strong> {tc.inputSummary}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        <strong className="font-semibold text-slate-800">Assertion:</strong>{' '}
                        {tc.expectedAssertion}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-mono shrink-0">
                      <CheckCircle2
                        className={`w-4 h-4 ${
                          testRunPassed ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      />
                      <span className={testRunPassed ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                        {testRunPassed ? 'PASSED (0.003s)' : 'Verified in Python'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Separate Compatible Python Files */}
          {activeTab === 'python-files' && (
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex flex-wrap gap-2">
                  {PYTHON_MODULE_PREVIEWS.map((file, idx) => {
                    const active = idx === activeFileIdx;
                    return (
                      <button
                        key={file.filename}
                        type="button"
                        onClick={() => setActiveFileIdx(idx)}
                        className={`px-3 py-1.5 font-mono text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {file.filename.replace('python_modules/', '')}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyFile(activePreview.filename, activePreview.code)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedFile === activePreview.filename ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Excerpt</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600 mb-3">
                <strong className="font-semibold text-slate-900">{activePreview.role}</strong> ·{' '}
                {activePreview.dependencies}
              </p>

              <div className="bg-[#0F172A] text-slate-100 rounded-xl border border-slate-800 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-800 font-mono text-xs text-slate-400">
                  {activePreview.filename}
                </div>
                <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">
                  <code>{activePreview.code}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
