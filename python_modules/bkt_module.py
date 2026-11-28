"""Standalone Bayesian Knowledge Tracing (BKT) module for LearnAdapt AI.

Responsibility:
  - Consumes a StudentAttemptInput event.
  - Updates mastery probability P(L_n) using hint-adjusted Bayesian inference.
  - Emits a standardized BKTKnowledgeState object ready to be handed to `rl_module.py`.

This file has ZERO dependency on `rl_module.py` so both modules can be developed,
versioned, and unit-tested independently.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

from contracts import BKTKnowledgeState, DifficultyTier, StudentAttemptInput


@dataclass(frozen=True)
class BKTParams:
    """Psychometric parameters calibrated per learning objective."""

    p_init: float = 0.35     # Prior probability learner already knows the skill
    p_transit: float = 0.18  # Probability of transitioning from unlearned -> learned
    p_slip: float = 0.10     # Probability of mistake despite mastery
    p_guess: float = 0.20    # Probability of guessing correctly without mastery
    hint_guess_step: float = 0.15  # Additional guess weight per hint used


class BKTEngine:
    """Computes updated learner knowledge state from attempt telemetry."""

    def __init__(self, params: BKTParams | None = None) -> None:
        self.params = params or BKTParams()

    @staticmethod
    def _binary_entropy(prob: float) -> float:
        """Measures epistemic uncertainty in mastery estimate (peaks at p = 0.5)."""
        clipped = min(max(prob, 1e-6), 1.0 - 1e-6)
        return round(
            -(clipped * math.log2(clipped) + (1.0 - clipped) * math.log2(1.0 - clipped)),
            4,
        )

    @staticmethod
    def _classify_tier(mastery_prob: float) -> DifficultyTier:
        if mastery_prob < 0.50:
            return "remedial"
        if mastery_prob < 0.85:
            return "core"
        return "stretch"

    def evaluate_attempt(self, attempt: StudentAttemptInput) -> BKTKnowledgeState:
        """Run a single Bayesian Knowledge Tracing update and emit BKTKnowledgeState."""
        attempt.validate()
        prior = attempt.prior_mastery

        effective_guess = min(
            0.78, self.params.p_guess + (attempt.hints_used * self.params.hint_guess_step)
        )

        if attempt.is_correct:
            numerator = prior * (1.0 - self.params.p_slip)
            denominator = numerator + (1.0 - prior) * effective_guess
        else:
            numerator = prior * self.params.p_slip
            denominator = numerator + (1.0 - prior) * (1.0 - effective_guess)

        posterior = numerator / max(denominator, 1e-9)
        updated_raw = posterior + (1.0 - posterior) * self.params.p_transit
        updated_mastery = round(min(max(updated_raw, 0.01), 0.99), 4)
        mastery_delta = round(updated_mastery - prior, 4)

        next_attempts = attempt.attempts_count + 1
        next_streak = 0 if attempt.is_correct else attempt.consecutive_errors + 1
        total_hints = attempt.total_hints_in_objective + attempt.hints_used
        hint_ratio = round(min(total_hints / max(next_attempts, 1), 3.0), 4)

        tier = self._classify_tier(updated_mastery)
        needs_remediation = updated_mastery < 0.45 or next_streak >= 2

        return BKTKnowledgeState(
            student_id=attempt.student_id,
            objective_id=attempt.objective_id,
            prior_mastery=round(prior, 4),
            updated_mastery=updated_mastery,
            mastery_delta=mastery_delta,
            mastery_uncertainty=self._binary_entropy(updated_mastery),
            difficulty_tier=tier,
            attempts_count=next_attempts,
            consecutive_errors=next_streak,
            hint_ratio=hint_ratio,
            last_response_time_ms=attempt.response_time_ms,
            needs_remediation=needs_remediation,
        )
