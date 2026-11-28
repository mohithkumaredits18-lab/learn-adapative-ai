"""Shared interface contracts between the BKT and RL modules in LearnAdapt AI.

Keeping these data structures in a dedicated contract file guarantees that
`bkt_module.py` and `rl_module.py` stay loosely coupled while sharing a single,
versioned JSON-serializable schema for in-process, FastAPI, or Redis handoffs.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from typing import Any, Dict, List, Literal, Optional

SCHEMA_VERSION = "1.0.0"

DifficultyTier = Literal["remedial", "core", "stretch"]
ActivityModality = Literal[
    "worked_example",
    "guided_practice",
    "core_drill",
    "concept_video",
    "stretch_problem",
    "spaced_review",
]
SelectionMode = Literal["exploit", "explore", "teacher_override", "fallback"]


@dataclass(frozen=True)
class StudentAttemptInput:
    """Raw learner interaction event received by the BKT module."""

    student_id: str
    objective_id: str
    activity_id: str
    is_correct: bool
    hints_used: int = 0
    response_time_ms: int = 15_000
    prior_mastery: float = 0.35
    attempts_count: int = 0
    consecutive_errors: int = 0
    total_hints_in_objective: int = 0

    def validate(self) -> None:
        if not (0.0 <= self.prior_mastery <= 1.0):
            raise ValueError("prior_mastery must be between 0.0 and 1.0")
        if self.hints_used < 0:
            raise ValueError("hints_used cannot be negative")
        if self.response_time_ms < 0:
            raise ValueError("response_time_ms cannot be negative")


@dataclass(frozen=True)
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
    schema_version: str = SCHEMA_VERSION
    timestamp_utc: str = field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "BKTKnowledgeState":
        return cls(
            student_id=str(data["student_id"]),
            objective_id=str(data["objective_id"]),
            prior_mastery=float(data["prior_mastery"]),
            updated_mastery=float(data["updated_mastery"]),
            mastery_delta=float(data["mastery_delta"]),
            mastery_uncertainty=float(data["mastery_uncertainty"]),
            difficulty_tier=data["difficulty_tier"],
            attempts_count=int(data["attempts_count"]),
            consecutive_errors=int(data["consecutive_errors"]),
            hint_ratio=float(data["hint_ratio"]),
            last_response_time_ms=int(data["last_response_time_ms"]),
            needs_remediation=bool(data["needs_remediation"]),
            schema_version=str(data.get("schema_version", SCHEMA_VERSION)),
            timestamp_utc=str(
                data.get("timestamp_utc", datetime.now(timezone.utc).isoformat())
            ),
        )


@dataclass(frozen=True)
class ActivityCandidate:
    """Teacher-approved learning activity available in PostgreSQL for selection."""

    activity_id: str
    objective_id: str
    title: str
    modality: ActivityModality
    difficulty_tier: DifficultyTier
    estimated_minutes: int
    prerequisite_mastery_min: float = 0.0

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True)
class RLRecommendationInput:
    """Complete input payload handed to the RL recommender module."""

    knowledge_state: BKTKnowledgeState
    candidate_activities: List[ActivityCandidate]
    recent_activity_ids: List[str] = field(default_factory=list)
    teacher_override_tier: Optional[DifficultyTier] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "knowledge_state": self.knowledge_state.to_dict(),
            "candidate_activities": [c.to_dict() for c in self.candidate_activities],
            "recent_activity_ids": list(self.recent_activity_ids),
            "teacher_override_tier": self.teacher_override_tier,
        }


@dataclass(frozen=True)
class RLRecommendationOutput:
    """Standardized recommendation returned by the RL module to FastAPI / React."""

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
    rationale: str
    policy_version: str = "rl-qpolicy-v1.0"
    schema_version: str = SCHEMA_VERSION

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True)
class RLRewardFeedback:
    """Closed-loop transition used to train the RL policy after the next BKT step."""

    prev_state_key: str
    action_modality: ActivityModality
    next_knowledge_state: BKTKnowledgeState
    completed_activity: bool = True
    frustration_signal: bool = False
