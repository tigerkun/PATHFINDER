"""Inputs and outputs for an evidence-based, stateless role review."""

from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints

ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
EvidenceText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]


class SkillEvidence(BaseModel):
    skill: ShortText
    description: EvidenceText


class ReadinessRequest(BaseModel):
    role: ShortText
    requirements: list[ShortText] = Field(min_length=1, max_length=30)
    evidence: list[SkillEvidence] = Field(default_factory=list, max_length=30)


class RequirementMatch(BaseModel):
    requirement: str
    evidence: list[str]


class ReadinessResponse(BaseModel):
    role: str
    rubric_version: str
    matched: list[RequirementMatch]
    missing: list[str]
    matched_count: int
    requirement_count: int
