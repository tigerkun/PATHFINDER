"""Contracts for public job opportunity discovery."""

import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

_BOARD_TOKEN = re.compile(r"^[A-Za-z0-9_-]{1,80}$")
Provider = Literal["greenhouse", "lever", "ashby", "adzuna", "jooble"]


class OpportunitySearchRequest(BaseModel):
    """Search explicitly selected public employer boards across supported ATSes."""

    board_tokens: list[str] = Field(default_factory=list, max_length=5)
    lever_sites: list[str] = Field(default_factory=list, max_length=5)
    ashby_boards: list[str] = Field(default_factory=list, max_length=5)
    query: str | None = Field(default=None, max_length=200)
    location: str | None = Field(default=None, max_length=120)
    per_board_limit: int = Field(default=100, ge=1, le=100)
    market_provider: Literal["adzuna", "jooble", "auto"] | None = None

    @field_validator("board_tokens", "lever_sites", "ashby_boards")
    @classmethod
    def normalize_board_names(cls, values: list[str]) -> list[str]:
        normalized: list[str] = []
        seen: set[str] = set()
        for value in values:
            token = value.strip()
            if not _BOARD_TOKEN.fullmatch(token):
                raise ValueError("Board names may contain only letters, numbers, _ and -.")
            key = token.casefold()
            if key not in seen:
                normalized.append(token)
                seen.add(key)
        return normalized

    @model_validator(mode="after")
    def require_a_board(self) -> "OpportunitySearchRequest":
        if self.market_provider and not (self.query or "").strip():
            raise ValueError("Enter a keyword for a market search.")
        if self.market_provider in ("jooble", "auto") and not (self.location or "").strip():
            raise ValueError("Enter a location for a market search with Jooble fallback.")
        if not (self.board_tokens or self.lever_sites or self.ashby_boards or self.market_provider):
            raise ValueError("Select a public board or market provider.")
        return self


class OpportunitySourceStatus(BaseModel):
    provider: Provider
    board_token: str
    status: Literal["success", "error"]
    result_count: int = 0
    error_code: str | None = None


class OpportunityListing(BaseModel):
    opportunity_id: str
    provider: Provider
    board_token: str
    title: str
    location: str | None = None
    departments: list[str] = Field(default_factory=list)
    source_updated_at: str | None = None
    source_posted_at: str | None = None
    source_url: str
    description_excerpt: str = ""
    compensation_summary: str | None = Field(default=None, max_length=500)
    company_name: str | None = Field(default=None, max_length=300)


class OpportunitySearchResponse(BaseModel):
    jobs: list[OpportunityListing]
    sources: list[OpportunitySourceStatus]
    checked_at: str
    duplicates_removed: int = 0
