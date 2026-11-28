import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { WORKFLOW_TRACKS, type WorkflowTrack } from '../data/moduleData';

interface SimulationAttempt {
  attemptNumber: number;
  outcome: 'Correct (Unassisted)' | 'Correct (With Hint)' | 'Incorrect';
  priorProb: number;
  updatedProb: number;
  tier: 'Remedial' | 'Core' | 'Stretch';
  recommendedItem: string;
}

const BKT_TRANSIT = 0.18;
const BKT_SLIP = 0.1;
const BKT_GUESS = 0.2;

function computeNextMastery(
  prior: number,
  isCorrect: boolean,
  hintsUsed: number
): { updated: number; tier: 'Remedial' | 'Core' | 'Stretch'; recommendedItem: string } {
  const effectiveGuess = Math.min(0.75, BKT_GUESS + hintsUsed * 0.18);
  const numerator = isCorrect
    ? prior * (1 - BKT_SLIP)
    : prior * BKT_SLIP;
  const denominator = isCorrect
    ? numerator + (1 - prior) * effectiveGuess
    : numerator + (1 - prior) * (1 - effectiveGuess);

  const posterior = numerator / Math.max(denominator, 1e-9);
  const rawUpdated = posterior + (1 - posterior) * BKT_TRANSIT;
  const updated = Number(Math.min(Math.max(rawUpdated, 0.05), 0.99).toFixed(4));

  if (updated < 0.5) {
    return {
      updated,
      tier: 'Remedial',
      recommendedItem: 'Worked Visual Example + Guided Sign-Flip Drill',
    };
  }
  if (updated < 0.85) {
    return {
      updated,
      tier: 'Core',
      recommendedItem: 'Multi-Step Linear Inequality Practice Set',
    };
  }
  return {
    updated,
    tier: 'Stretch',
    recommendedItem: 'Compound Inequality Word Problem Challenge',
  };
}

export function WorkflowsAndSimulatorSection() {
  const [activeTrackId, setActiveTrackId] = useState<WorkflowTrack['id']>('student');
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Interactive BKT Adaptive Engine Sandbox State
  const [masteryProb, setMasteryProb] = useState(0.38);
  const [history, setHistory] = useState<SimulationAttempt[]>([
    {
      attemptNumber: 0,
      outcome: 'Incorrect',
      priorProb: 0.45,
      updatedProb: 0.38,
      tier: 'Remedial',
      recommendedItem: 'Diagnostic Baseline — Prerequisite Check',
    },
  ]);

  const activeTrack =
    WORKFLOW_TRACKS.find((t) => t.id === activeTrackId) ?? WORKFLOW_TRACKS[0];
  const currentStep = activeTrack.steps[stepIndex] ?? activeTrack.steps[0];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= activeTrack.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeTrack.steps.length]);

  function handleSelectTrack(trackId: WorkflowTrack['id']) {
    setActiveTrackId(trackId);
    setStepIndex(0);
    setIsPlaying(false);
  }

  function handleSimulateAttempt(
    outcome: SimulationAttempt['outcome'],
    isCorrect: boolean,
    hintsUsed: number
  ) {
    const priorProb = masteryProb;
    const { updated, tier, recommendedItem } = computeNextMastery(
      priorProb,
      isCorrect,
      hintsUsed
    );
    setMasteryProb(updated);
    setHistory((prev) => [
      {
        attemptNumber: prev.length,
        outcome,
        priorProb,
        updatedProb: updated,
        tier,
        recommendedItem,
      },
      ...prev.slice(0, 5),
    ]);
  }

  function handleResetSimulation() {
    setMasteryProb(0.38);
    setHistory([
      {
        attemptNumber: 0,
        outcome: 'Incorrect',
        priorProb: 0.45,
        updatedProb: 0.38,
        tier: 'Remedial',
        recommendedItem: 'Diagnostic Baseline — Prerequisite Check',
      },
    ]);
  }

  const currentTier: 'Remedial' | 'Core' | 'Stretch' =
    masteryProb < 0.5 ? 'Remedial' : masteryProb < 0.85 ? 'Core' : 'Stretch';
  const latestEvent = history[0];

  return (
    <section id="section-3" className="py-16 lg:py-20 border-b border-slate-200">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Chapter Header + Context Photo Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Section 03 · Operational Blueprint & Interactive Workflows
            </p>
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
              03. How It Will Be Used in LearnAdapt AI
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              In production, React, FastAPI, PostgreSQL, and Python’s adaptive scoring models work
              together inside tightly scoped operational loops. Students experience frictionless,
              mastery-paced lessons; teachers gain live intervention insight with override authority;
              and administrators enforce district-wide governance without slowing down classroom traffic.
            </p>
            <p className="mt-3 text-sm text-slate-500">
              Select a stakeholder workflow below and step through each stage to inspect the exact
              React behavior, FastAPI endpoint, PostgreSQL transaction, and AI/ML decision.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-56 lg:h-full min-h-[220px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imageError ? (
                <img
                  src="/src/assets/images/workflow_adaptive_classroom_1795847826881.jpg"
                  alt="Students and an instructor collaborating in an adaptive learning classroom with tablets"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100">
                  <p className="text-sm font-semibold text-slate-700">
                    LearnAdapt AI Classroom Context
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Synchronized student practice with live educator intervention
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-4">
                <p className="text-xs font-medium text-white">
                  Human-in-the-loop adaptive instruction: automated pacing paired with educator oversight
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Two-Zone Interactive Workflow Sandbox */}
        <div className="mt-12 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div
              role="tablist"
              aria-label="Workflow tracks"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit"
            >
              {WORKFLOW_TRACKS.map((track) => {
                const active = track.id === activeTrackId;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectTrack(track.id)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {track.label}
                  </button>
                );
              })}
            </div>

            {/* Playback Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex((i) => Math.max(0, i - 1));
                }}
                disabled={stepIndex === 0}
                aria-label="Previous workflow step"
                className="p-2 text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (stepIndex >= activeTrack.steps.length - 1) {
                    setStepIndex(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#0284C7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Auto-Step</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex((i) => Math.min(activeTrack.steps.length - 1, i + 1));
                }}
                disabled={stepIndex === activeTrack.steps.length - 1}
                aria-label="Next workflow step"
                className="p-2 text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex(0);
                }}
                aria-label="Reset workflow to step 1"
                className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Workflow Stage + Technical Breakdown Deck */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Zone: Interactive Workflow Step Graph (5 cols) */}
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-slate-500">
                {activeTrack.subtitle}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                <strong className="font-semibold text-slate-900">Outcome Goal:</strong> {activeTrack.goal}
              </p>

              <ol className="mt-5 space-y-2.5">
                {activeTrack.steps.map((step, idx) => {
                  const isCurrent = idx === stepIndex;
                  const isCompleted = idx < stepIndex;
                  return (
                    <li key={step.stepNumber}>
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          setStepIndex(idx);
                        }}
                        className={`w-full text-left px-4 py-3 rounded-lg border transition-colors duration-150 cursor-pointer flex items-start gap-3.5 ${
                          isCurrent
                            ? 'bg-[#F0F9FF] border-[#0284C7] text-slate-900'
                            : isCompleted
                            ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums mt-0.5 shrink-0 ${
                            isCurrent
                              ? 'text-[#0284C7]'
                              : isCompleted
                              ? 'text-emerald-700'
                              : 'text-slate-400'
                          }`}
                        >
                          0{step.stepNumber}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 leading-snug">
                            {step.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                            {step.summary}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Right Zone: Full-Stack Execution Breakdown Deck (7 cols) */}
            <div className="lg:col-span-7 bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <p className="font-mono text-xs text-[#0284C7] tabular-nums">
                      Step 0{currentStep.stepNumber} of 0{activeTrack.steps.length} · {activeTrack.label}
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                      {currentStep.title}
                    </h3>
                  </div>
                </div>

                <dl className="mt-5 divide-y divide-slate-200 text-sm">
                  <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-4 font-semibold text-slate-900">User Action</dt>
                    <dd className="sm:col-span-8 text-slate-600 leading-relaxed">
                      {currentStep.actorAction}
                    </dd>
                  </div>
                  <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-4 font-semibold text-slate-900">Frontend (React)</dt>
                    <dd className="sm:col-span-8 text-slate-600 leading-relaxed">
                      {currentStep.reactBehavior}
                    </dd>
                  </div>
                  <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-4 font-semibold text-slate-900">Backend (FastAPI)</dt>
                    <dd className="sm:col-span-8 font-mono text-xs text-[#0369A1] bg-white border border-slate-200 rounded px-2.5 py-1.5 w-fit max-w-full overflow-x-auto">
                      {currentStep.fastapiEndpoint}
                    </dd>
                  </div>
                  <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-4 font-semibold text-slate-900">Database (PostgreSQL)</dt>
                    <dd className="sm:col-span-8 text-slate-600 leading-relaxed">
                      {currentStep.postgresOperation}
                    </dd>
                  </div>
                  <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-4 font-semibold text-slate-900">AI/ML Engine Decision</dt>
                    <dd className="sm:col-span-8 text-slate-600 leading-relaxed">
                      {currentStep.aiMlDecision}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Step progress bar */}
              <div className="mt-6 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>Workflow Completion</span>
                  <span className="font-mono tabular-nums">
                    {Math.round(((stepIndex + 1) / activeTrack.steps.length) * 100)}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0284C7] transition-all duration-200"
                    style={{
                      width: `${((stepIndex + 1) / activeTrack.steps.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Adaptive Mastery (BKT) Live Sandbox */}
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-[#0284C7]">
                Interactive Adaptive Loop Demonstration
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">
                Live Bayesian Knowledge Tracing (BKT) Routing Sandbox
              </h3>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                Simulate student answers on <span className="font-medium text-slate-900">Objective 3.2: Linear Inequalities</span> to observe how FastAPI recalculates mastery probability{' '}
                <span className="font-mono text-xs">P(L_n)</span> and shifts content difficulty tiers in real time.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetSimulation}
              className="self-start lg:self-auto px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset Learner
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 cols: Controls + Live Gauge + Recent PostgreSQL Attempt Log */}
            <div className="lg:col-span-7 space-y-6">
              {/* Action Buttons */}
              <div>
                <p className="text-xs font-semibold text-slate-900 mb-3">
                  Simulate Next Student Submission
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleSimulateAttempt('Correct (Unassisted)', true, 0)}
                    className="px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Answer Correctly
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulateAttempt('Correct (With Hint)', true, 1)}
                    className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Correct After Hint
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulateAttempt('Incorrect', false, 0)}
                    className="px-4 py-2.5 text-sm font-semibold text-slate-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Answer Incorrectly
                  </button>
                </div>
              </div>

              {/* Mastery Probability Bar with explicit threshold markers */}
              <div className="pt-4 border-t border-slate-200">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <div>
                    <span className="text-sm font-semibold text-slate-900">
                      Estimated Mastery Probability{' '}
                    </span>
                    <span className="font-mono text-xs text-slate-500">P(L_n)</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                      {(masteryProb * 100).toFixed(1)}%
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        currentTier === 'Stretch'
                          ? 'text-emerald-700'
                          : currentTier === 'Core'
                          ? 'text-[#0284C7]'
                          : 'text-amber-700'
                      }`}
                    >
                      Active Tier: {currentTier}
                    </span>
                  </div>
                </div>

                {/* Threshold bar */}
                <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className={`h-full transition-all duration-200 ${
                      currentTier === 'Stretch'
                        ? 'bg-emerald-600'
                        : currentTier === 'Core'
                        ? 'bg-[#0284C7]'
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.round(masteryProb * 100)}%` }}
                  />
                  {/* Threshold tick lines at 50% and 85% */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-[50%] w-px bg-slate-400"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-[85%] w-px bg-slate-400"
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                  <span>0% Remedial (&lt;50%)</span>
                  <span>50% Core (50–84%)</span>
                  <span>85% Stretch (85%+)</span>
                </div>

                <p className="mt-4 text-sm text-slate-700">
                  <strong className="font-semibold text-slate-900">Next Selected Activity:</strong>{' '}
                  {latestEvent.recommendedItem}
                </p>
              </div>

              {/* Compact Attempt History Table */}
              <div className="pt-4 border-t border-slate-200 overflow-x-auto">
                <p className="text-xs font-semibold text-slate-900 mb-2.5">
                  Recent PostgreSQL Attempt Transitions
                </p>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-medium">#</th>
                      <th className="py-2 pr-3 font-medium">Outcome</th>
                      <th className="py-2 pr-3 font-medium">Prior → Updated</th>
                      <th className="py-2 font-medium">Routed Tier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {history.map((item) => (
                      <tr key={item.attemptNumber}>
                        <td className="py-2 pr-3 text-slate-500">#{item.attemptNumber}</td>
                        <td className="py-2 pr-3 font-sans text-slate-800">{item.outcome}</td>
                        <td className="py-2 pr-3 text-slate-700">
                          {(item.priorProb * 100).toFixed(1)}% → {(item.updatedProb * 100).toFixed(1)}%
                        </td>
                        <td className="py-2 font-sans font-medium text-slate-900">{item.tier}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right 5 cols: Live FastAPI Response Payload Preview */}
            <div className="lg:col-span-5">
              <div className="bg-[#0F172A] text-slate-100 rounded-xl border border-slate-800 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-300">
                    Live POST /api/v1/attempts Response
                  </span>
                  <span className="font-mono text-[11px] text-emerald-400 tabular-nums">
                    201 Created
                  </span>
                </div>
                <pre className="p-4 text-xs leading-relaxed font-mono overflow-x-auto text-slate-200">
                  <code>
                    {JSON.stringify(
                      {
                        objective_id: 'obj_3_2_linear_inequalities',
                        bkt_parameters: {
                          p_transit: BKT_TRANSIT,
                          p_slip: BKT_SLIP,
                          p_guess: BKT_GUESS,
                        },
                        prior_mastery: latestEvent.priorProb,
                        updated_mastery: latestEvent.updatedProb,
                        next_difficulty_tier: latestEvent.tier.toLowerCase(),
                        next_recommended_activity: latestEvent.recommendedItem,
                        persisted_to: 'postgresql.mastery_states + redis_cache',
                      },
                      null,
                      2
                    )}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
