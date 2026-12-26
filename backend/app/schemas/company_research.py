"""Contracts for bounded, source-attributed company web research."""

from pydantic import BaseModel, Field, field_validator


class CompanyResearchRequest(BaseModel):
    company: str = Field(min_length=2, max_length=120)
    role_or_topic: str | None = Field(default=None, max_length=120)
    location: str | None = Field(default=None, max_length=100)

    @field_validator("company", "role_or_topic", "location")
    @classmethod
    def trim_text(cls, value: str | None) -> str | None:
        return value.strip() if value is not None else None

    @field_validator("company")
    @classmethod
    def require_company_name(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Enter a company name.")
        return value.strip()


class CompanyResearchResult(BaseModel):
    title: str
    url: str
    snippet: str = ""
    source_domain: str
    published_at: str | None = None


class CompanyEvidenceGroups(BaseModel):
    openings: list[CompanyResearchResult] = Field(default_factory=list)
    pay: list[CompanyResearchResult] = Field(default_factory=list)
    workplace: list[CompanyResearchResult] = Field(default_factory=list)
    other: list[CompanyResearchResult] = Field(default_factory=list)


class CompanyResearchResponse(BaseModel):
    company: str
    query: str
    results: list[CompanyResearchResult]
    provider: str = "firecrawl"
    checked_at: str
    limitations: list[str] = Field(default_factory=list)
    groups: CompanyEvidenceGroups = Field(default_factory=CompanyEvidenceGroups)
