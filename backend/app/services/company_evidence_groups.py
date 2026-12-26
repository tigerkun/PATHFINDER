"""Group search snippets for discovery. Groups do not verify their claims."""

import re

from app.schemas.company_research import CompanyEvidenceGroups, CompanyResearchResult

_CUES = (
    ("pay", re.compile(r"\b(salar(?:y|ies)|compensation|pay ranges?|pay bands?|wages?)\b", re.I)),
    ("workplace", re.compile(r"\b(workplace|work.life balance|employee reviews?|work culture|work culture|interview experience|work stress)\b", re.I)),
    ("openings", re.compile(r"\b(careers?|jobs?|hiring|open roles?|openings?|vacancies|internships?)\b", re.I)),
)


def group_company_evidence(results: list[CompanyResearchResult]) -> CompanyEvidenceGroups:
    """Prefer title cues, then snippet cues. Keep the first occurrence of each URL."""
    groups = CompanyEvidenceGroups()
    seen: set[str] = set()
    for result in results:
        if result.url in seen:
            continue
        seen.add(result.url)
        category = "other"
        for text in (result.title, result.snippet):
            match = next((name for name, pattern in _CUES if pattern.search(text)), None)
            if match:
                category = match
                break
        getattr(groups, category).append(result)
    return groups
