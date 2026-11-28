"""Standalone Reinforcement Learning (RL) Activity Recommender for LearnAdapt AI.

Responsibility:
  - Consumes a BKTKnowledgeState (from `bkt_module.py`) + candidate activities.
  - Maps the BKT knowledge vector into a discrete RL state representation.
  - Selects the optimal next learning activity using Q-learning with warm-started
    pedagogical priors, epsilon-greedy exploration, anti-repetition filtering,
    and hard teacher-override compliance.
  - Updates Q-values from closed-loop BKT mastery-gain rewards.

This file has ZERO dependency on `bkt_module.py`; both communicate strictly
through `contracts.py`.
"""

from __future__ import annotations

import random
from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

from contracts import (
    ActivityCandidate,
    ActivityModality,
    BKTKnowledgeState,
    DifficultyTier,
    RLRecommendationInput,
    RLRecommendationOutput,
    RLRewardFeedback,
    SelectionMode,
)

ALL_MODALITIES: Tuple[ActivityModality, ...] = (
    "concept_video",
    "worked_example",
    "guided_practice",
    "core_drill",
    "stretch_problem",
    "spaced_review",
)


@dataclass
class RLPolicyConfig:
    """Hyperparameters governing the tabular Q-learning policy."""

    learning_rate: float = 0.25      # alpha
    discount_factor: float = 0.85    # gamma
    epsilon: float = 0.08            # exploration rate (set 0.0 for deterministic prod eval)
    seed: Optional[int] = 42


class RLActivityRecommender:
    """Contextual Q-Learning policy recommending the next optimal learning activity."""

    def __init__(self, config: RLPolicyConfig | None = None) -> None:
        self.config = config or RLPolicyConfig()
        self._rng = random.Random(self.config.seed)
        self._q_table: Dict[str, Dict[ActivityModality, float]] = {}

    @staticmethod
    def encode_state(state: BKTKnowledgeState) -> str:
        """Convert continuous BKT output into an interpretable discrete RL state key."""
        if state.updated_mastery < 0.45:
            mastery_band = "low"
        elif state.updated_mastery < 0.80:
            mastery_band = "mid"
        else:
            mastery_band = "high"

        streak_band = "struggling" if state.consecutive_errors >= 2 else "stable"
        hint_band = "hint_heavy" if state.hint_ratio >= 0.75 else "independent"
        return f"{mastery_band}|{streak_band}|{hint_band}"

    def _warm_start_priors(self, state_key: str) -> Dict[ActivityModality, float]:
        """Pedagogically sound Q-value priors prevent cold-start bad recommendations."""
        mastery_band, streak_band, hint_band = state_key.split("|")

        if mastery_band == "low" and streak_band == "struggling":
            return {
                "concept_video": 0.78,
                "worked_example": 0.90,
                "guided_practice": 0.72,
                "core_drill": 0.22,
                "stretch_problem": 0.05,
                "spaced_review": 0.30,
            }
        if mastery_band == "low":
            return {
                "concept_video": 0.66,
                "worked_example": 0.80,
                "guided_practice": 0.88 if hint_band == "independent" else 0.74,
                "core_drill": 0.42,
                "stretch_problem": 0.10,
                "spaced_review": 0.35,
            }
        if mastery_band == "mid":
            return {
                "concept_video": 0.28,
                "worked_example": 0.52 if streak_band == "struggling" else 0.44,
                "guided_practice": 0.82 if hint_band == "hint_heavy" else 0.68,
                "core_drill": 0.88 if streak_band == "stable" else 0.55,
                "stretch_problem": 0.48,
                "spaced_review": 0.56,
            }
        # high mastery (>= 0.80)
        return {
            "concept_video": 0.10,
            "worked_example": 0.18,
            "guided_practice": 0.32,
            "core_drill": 0.55,
            "stretch_problem": 0.92 if streak_band == "stable" else 0.65,
            "spaced_review": 0.76,
        }

    def get_q_values(self, state_key: str) -> Dict[ActivityModality, float]:
        if state_key not in self._q_table:
            self._q_table[state_key] = self._warm_start_priors(state_key)
        return self._q_table[state_key]

    def _filter_candidates(
        self,
        candidates: List[ActivityCandidate],
        recent_ids: List[str],
        override_tier: Optional[DifficultyTier],
        mastery: float,
    ) -> Tuple[List[ActivityCandidate], bool]:
        if not candidates:
            raise ValueError("candidate_activities must contain at least one approved activity")

        pool = list(candidates)
        override_applied = False

        if override_tier is not None:
            tier_matched = [c for c in pool if c.difficulty_tier == override_tier]
            if tier_matched:
                pool = tier_matched
                override_applied = True

        # Respect prerequisite mastery thresholds when eligible options exist
        prereq_ok = [c for c in pool if mastery >= c.prerequisite_mastery_min]
        if prereq_ok:
            pool = prereq_ok

        # Avoid immediate repetition of recently completed activities when alternatives exist
        fresh = [c for c in pool if c.activity_id not in set(recent_ids)]
        if fresh:
            pool = fresh

        return pool, override_applied

    def recommend(self, request: RLRecommendationInput) -> RLRecommendationOutput:
        """Select the next suitable learning activity given BKT knowledge state."""
        bkt = request.knowledge_state
        state_key = self.encode_state(bkt)
        q_map = self.get_q_values(state_key)

        eligible, override_applied = self._filter_candidates(
            candidates=request.candidate_activities,
            recent_ids=request.recent_activity_ids,
            override_tier=request.teacher_override_tier,
            mastery=bkt.updated_mastery,
        )

        # Score each eligible candidate using Q(s, modality) + tier alignment bonus
        scored: List[Tuple[ActivityCandidate, float]] = []
        for candidate in eligible:
            base_q = q_map.get(candidate.modality, 0.5)
            tier_bonus = 0.08 if candidate.difficulty_tier == bkt.difficulty_tier else 0.0
            scored.append((candidate, round(base_q + tier_bonus, 4)))

        scored.sort(key=lambda pair: pair[1], reverse=True)

        # Epsilon-greedy selection (disabled when a teacher override is active)
        selection_mode: SelectionMode
        if override_applied:
            chosen, chosen_score = scored[0]
            selection_mode = "teacher_override"
        elif len(scored) > 1 and self._rng.random() < self.config.epsilon:
            chosen, chosen_score = self._rng.choice(scored[: min(3, len(scored))])
            selection_mode = "explore"
        else:
            chosen, chosen_score = scored[0]
            selection_mode = "exploit"

        total_score = sum(max(s, 0.01) for _, s in scored)
        confidence = round(min(max(chosen_score / max(total_score, 1e-6), 0.15), 0.99), 4)

        rationale = self._build_rationale(bkt, chosen, state_key, selection_mode)
        return RLRecommendationOutput(
            student_id=bkt.student_id,
            objective_id=bkt.objective_id,
            recommended_activity_id=chosen.activity_id,
            recommended_title=chosen.title,
            recommended_modality=chosen.modality,
            target_difficulty_tier=chosen.difficulty_tier,
            rl_state_key=state_key,
            selection_mode=selection_mode,
            confidence=confidence,
            q_value_scores={c.activity_id: score for c, score in scored},
            rationale=rationale,
        )

    @staticmethod
    def _build_rationale(
        bkt: BKTKnowledgeState,
        chosen: ActivityCandidate,
        state_key: str,
        mode: SelectionMode,
    ) -> str:
        pct = round(bkt.updated_mastery * 100, 1)
        if mode == "teacher_override":
            return (
                f"Teacher override active ({chosen.difficulty_tier} tier); selected "
                f"'{chosen.title}' ({chosen.modality}) at mastery {pct}%."
            )
        if mode == "explore":
            return (
                f"Controlled RL exploration in state '{state_key}' (mastery {pct}%) "
                f"testing '{chosen.title}' ({chosen.modality}) to gather reward feedback."
            )
        return (
            f"State '{state_key}' with BKT mastery {pct}% and streak {bkt.consecutive_errors} "
            f"error(s): highest expected learning gain via '{chosen.title}' ({chosen.modality})."
        )

    @staticmethod
    def compute_reward(feedback: RLRewardFeedback) -> float:
        """Pedagogical reward shaping based on BKT mastery delta & learner engagement."""
        mastery_gain_reward = feedback.next_knowledge_state.mastery_delta * 4.0
        completion_bonus = 0.25 if feedback.completed_activity else -0.35
        frustration_penalty = -0.40 if feedback.frustration_signal else 0.0
        mastery_milestone = 0.30 if feedback.next_knowledge_state.updated_mastery >= 0.85 else 0.0
        return round(
            mastery_gain_reward + completion_bonus + frustration_penalty + mastery_milestone,
            4,
        )

    def update_policy(self, feedback: RLRewardFeedback) -> float:
        """Apply a temporal-difference Q-learning update after observing BKT outcome."""
        reward = self.compute_reward(feedback)
        next_state_key = self.encode_state(feedback.next_knowledge_state)

        prev_q_map = self.get_q_values(feedback.prev_state_key)
        next_q_map = self.get_q_values(next_state_key)

        current_q = prev_q_map[feedback.action_modality]
        max_next_q = max(next_q_map.values())

        td_target = reward + (self.config.discount_factor * max_next_q)
        updated_q = current_q + self.config.learning_rate * (td_target - current_q)
        prev_q_map[feedback.action_modality] = round(max(min(updated_q, 2.0), -1.0), 4)
        return reward
