"""Integration bridge and automated compatibility test suite for BKT + RL modules.

Demonstrates:
  1. Direct in-process handoff (FastAPI hot path < 5 ms).
  2. JSON-serialized contract handoff (HTTP microservice or Redis pub/sub).
  3. Closed-loop training update (BKT mastery delta -> RL reward update).

Run with:
  python3 -m unittest python_modules/test_bkt_rl_integration.py -v
"""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

# Ensure sibling imports work cleanly whether run from repo root or python_modules/
MODULE_DIR = Path(__file__).resolve().parent
if str(MODULE_DIR) not in sys.path:
    sys.path.insert(0, str(MODULE_DIR))

from bkt_module import BKTEngine
from contracts import (
    ActivityCandidate,
    BKTKnowledgeState,
    RLRecommendationInput,
    RLRewardFeedback,
    StudentAttemptInput,
)
from rl_module import RLActivityRecommender, RLPolicyConfig


SAMPLE_CATALOG = [
    ActivityCandidate(
        activity_id="act_vid_01",
        objective_id="obj_3_2",
        title="Visual Walkthrough: Sign-Flip Rule",
        modality="concept_video",
        difficulty_tier="remedial",
        estimated_minutes=3,
    ),
    ActivityCandidate(
        activity_id="act_wk_02",
        objective_id="obj_3_2",
        title="Worked Example: Negative Coefficients",
        modality="worked_example",
        difficulty_tier="remedial",
        estimated_minutes=4,
    ),
    ActivityCandidate(
        activity_id="act_gp_03",
        objective_id="obj_3_2",
        title="Guided Practice: Step-by-Step Inequalities",
        modality="guided_practice",
        difficulty_tier="remedial",
        estimated_minutes=5,
    ),
    ActivityCandidate(
        activity_id="act_cd_04",
        objective_id="obj_3_2",
        title="Core Drill: Multi-Step Linear Inequalities",
        modality="core_drill",
        difficulty_tier="core",
        estimated_minutes=6,
        prerequisite_mastery_min=0.45,
    ),
    ActivityCandidate(
        activity_id="act_st_05",
        objective_id="obj_3_2",
        title="Stretch Challenge: Compound Word Problems",
        modality="stretch_problem",
        difficulty_tier="stretch",
        estimated_minutes=8,
        prerequisite_mastery_min=0.78,
    ),
    ActivityCandidate(
        activity_id="act_sr_06",
        objective_id="obj_3_2",
        title="Spaced Review: Quick Mastery Retention Check",
        modality="spaced_review",
        difficulty_tier="core",
        estimated_minutes=2,
        prerequisite_mastery_min=0.50,
    ),
]


class TestBKTRLIntegration(unittest.TestCase):
    def setUp(self) -> None:
        self.bkt = BKTEngine()
        # Deterministic evaluation (epsilon=0.0) for reproducible assertions
        self.rl = RLActivityRecommender(RLPolicyConfig(epsilon=0.0, seed=42))

    def test_json_contract_roundtrip_between_bkt_and_rl(self) -> None:
        """Verify BKT output serializes cleanly to JSON and hydrates inside RL."""
        attempt = StudentAttemptInput(
            student_id="stu_101",
            objective_id="obj_3_2",
            activity_id="act_cd_04",
            is_correct=False,
            hints_used=1,
            prior_mastery=0.40,
            attempts_count=2,
            consecutive_errors=1,
        )
        bkt_output = self.bkt.evaluate_attempt(attempt)

        # Simulate network / Redis JSON transport boundary
        wire_payload = json.dumps(bkt_output.to_dict())
        hydrated_state = BKTKnowledgeState.from_dict(json.loads(wire_payload))

        self.assertEqual(hydrated_state.updated_mastery, bkt_output.updated_mastery)
        self.assertTrue(hydrated_state.needs_remediation)

        rec = self.rl.recommend(
            RLRecommendationInput(
                knowledge_state=hydrated_state,
                candidate_activities=SAMPLE_CATALOG,
                recent_activity_ids=["act_cd_04"],
            )
        )
        self.assertEqual(rec.target_difficulty_tier, "remedial")
        self.assertEqual(rec.recommended_modality, "worked_example")
        self.assertEqual(rec.selection_mode, "exploit")

    def test_high_mastery_routes_to_stretch_challenge(self) -> None:
        """Verify strong learners progress cleanly to stretch activities."""
        attempt = StudentAttemptInput(
            student_id="stu_202",
            objective_id="obj_3_2",
            activity_id="act_cd_04",
            is_correct=True,
            hints_used=0,
            prior_mastery=0.80,
            attempts_count=4,
            consecutive_errors=0,
        )
        bkt_state = self.bkt.evaluate_attempt(attempt)
        self.assertGreaterEqual(bkt_state.updated_mastery, 0.85)

        rec = self.rl.recommend(
            RLRecommendationInput(
                knowledge_state=bkt_state,
                candidate_activities=SAMPLE_CATALOG,
                recent_activity_ids=["act_cd_04"],
            )
        )
        self.assertEqual(rec.recommended_modality, "stretch_problem")
        self.assertEqual(rec.target_difficulty_tier, "stretch")

    def test_teacher_override_takes_strict_precedence(self) -> None:
        """Teacher pacing overrides must outrank RL Q-values."""
        attempt = StudentAttemptInput(
            student_id="stu_303",
            objective_id="obj_3_2",
            activity_id="act_cd_04",
            is_correct=True,
            hints_used=0,
            prior_mastery=0.85,
            attempts_count=5,
        )
        bkt_state = self.bkt.evaluate_attempt(attempt)

        rec = self.rl.recommend(
            RLRecommendationInput(
                knowledge_state=bkt_state,
                candidate_activities=SAMPLE_CATALOG,
                teacher_override_tier="remedial",
            )
        )
        self.assertEqual(rec.selection_mode, "teacher_override")
        self.assertEqual(rec.target_difficulty_tier, "remedial")

    def test_closed_loop_q_policy_updates_from_bkt_reward(self) -> None:
        """Verify RL Q-values update when BKT observes positive mastery growth."""
        first_state = self.bkt.evaluate_attempt(
            StudentAttemptInput(
                student_id="stu_404",
                objective_id="obj_3_2",
                activity_id="act_gp_03",
                is_correct=False,
                prior_mastery=0.38,
                consecutive_errors=1,
            )
        )
        rec = self.rl.recommend(
            RLRecommendationInput(
                knowledge_state=first_state,
                candidate_activities=SAMPLE_CATALOG,
            )
        )
        q_before = self.rl.get_q_values(rec.rl_state_key)[rec.recommended_modality]

        # Student completes the recommended activity and answers correctly
        second_state = self.bkt.evaluate_attempt(
            StudentAttemptInput(
                student_id="stu_404",
                objective_id="obj_3_2",
                activity_id=rec.recommended_activity_id,
                is_correct=True,
                prior_mastery=first_state.updated_mastery,
                attempts_count=first_state.attempts_count,
            )
        )
        reward = self.rl.update_policy(
            RLRewardFeedback(
                prev_state_key=rec.rl_state_key,
                action_modality=rec.recommended_modality,
                next_knowledge_state=second_state,
                completed_activity=True,
                frustration_signal=False,
            )
        )
        q_after = self.rl.get_q_values(rec.rl_state_key)[rec.recommended_modality]

        self.assertGreater(reward, 0.0)
        self.assertGreater(q_after, q_before)


if __name__ == "__main__":
    unittest.main()
