"""Read and normalize listed public Ashby job postings."""

from __future__ import annotations

import re
from urllib.parse import quote, urlparse

import httpx

from app.schemas.opportunities import OpportunityListing

ASHBY_JOB_BOARD_API = "https://api.ashbyhq.com/posting-api/job-board"
_BOARD_TOKEN = re.compile(r"^[A-Za-z0-9_-]{1,80}$")
_JOB_ID = re.compile(r"^[A-Za-z0-9_-]{1,120}$")


class AshbySourceError(Exception):
    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


def _string(value: object, limit: int = 300) -> str | None:
    if not isinstance(value, str):
        return None
    cleaned = value.strip()
    return cleaned[:limit] if cleaned else None


def _normalize(board: str, raw: object) -> OpportunityListing | None:
    if not isinstance(raw, dict) or raw.get("isListed") is False:
        return None
    job_id = _string(raw.get("id"), 120)
    title = _string(raw.get("title"), 300)
    if not job_id or not _JOB_ID.fullmatch(job_id) or not title:
        return None

    raw_url = _string(raw.get("jobUrl"), 2048)
    parsed_url = urlparse(raw_url or "")
    source_url = (
        raw_url
        if parsed_url.scheme == "https" and parsed_url.hostname == "jobs.ashbyhq.com"
        else f"https://jobs.ashbyhq.com/{quote(board)}/{quote(job_id)}"
    )
    department = _string(raw.get("department"), 120)
    team = _string(raw.get("team"), 120)
    return OpportunityListing(
        opportunity_id=f"ashby:{board.casefold()}:{job_id}",
        provider="ashby",
        board_token=board,
        title=title,
        location=_string(raw.get("location"), 300),
        departments=[value for value in (department, team) if value],
        source_updated_at=_string(raw.get("publishedAt"), 64),
        source_url=source_url,
        description_excerpt=_string(raw.get("descriptionPlain"), 12_000) or "",
        compensation_summary=_compensation(raw),
    )


def _compensation(raw: dict) -> str | None:
    compensation = raw.get("compensation")
    if not isinstance(compensation, dict):
        return None
    for key in ("scrapeableCompensationSalarySummary", "compensationTierSummary"):
        summary = _string(compensation.get(key), 500)
        if summary:
            return summary
    return None


async def fetch_ashby_board(
    client: httpx.AsyncClient,
    board: str,
    per_board_limit: int = 100,
) -> list[OpportunityListing]:
    """Fetch one public Ashby board, excluding postings not listed publicly."""
    if not _BOARD_TOKEN.fullmatch(board):
        raise AshbySourceError("invalid_board_name")
    try:
        response = await client.get(
            f"{ASHBY_JOB_BOARD_API}/{board}",
            params={"includeCompensation": "true"},
            headers={"Accept": "application/json"},
        )
    except httpx.TimeoutException as exc:
        raise AshbySourceError("source_timeout") from exc
    except httpx.HTTPError as exc:
        raise AshbySourceError("source_unavailable") from exc

    if response.status_code == 404:
        raise AshbySourceError("board_not_found")
    if response.status_code == 429:
        raise AshbySourceError("source_rate_limited")
    if response.status_code >= 400:
        raise AshbySourceError("source_unavailable")
    try:
        payload = response.json()
    except ValueError as exc:
        raise AshbySourceError("invalid_source_response") from exc
    jobs = payload.get("jobs") if isinstance(payload, dict) else None
    if not isinstance(jobs, list):
        raise AshbySourceError("invalid_source_response")
    normalized = [job for raw in jobs if (job := _normalize(board, raw)) is not None]
    return normalized[:per_board_limit]
