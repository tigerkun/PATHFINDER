"""Compare explicitly named skills with user-supplied evidence."""

from app.schemas.readiness import ReadinessRequest, ReadinessResponse, RequirementMatch

RUBRIC_VERSION = "explicit-skill-coverage-v1"


def _key(value: str) -> str:
    return " ".join(value.casefold().split())


def review_readiness(payload: ReadinessRequest) -> ReadinessResponse:
    evidence_by_skill: dict[str, list[str]] = {}
    for item in payload.evidence:
        descriptions = evidence_by_skill.setdefault(_key(item.skill), [])
        if item.description not in descriptions:
            descriptions.append(item.description)

    matched: list[RequirementMatch] = []
    missing: list[str] = []
    seen: set[str] = set()
    for requirement in payload.requirements:
        key = _key(requirement)
        if key in seen:
            continue
        seen.add(key)
        evidence = evidence_by_skill.get(key)
        if evidence:
            matched.append(RequirementMatch(requirement=requirement, evidence=evidence))
        else:
            missing.append(requirement)

    return ReadinessResponse(
        role=payload.role,
        rubric_version=RUBRIC_VERSION,
        matched=matched,
        missing=missing,
        matched_count=len(matched),
        requirement_count=len(seen),
    )
