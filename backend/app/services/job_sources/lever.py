"""Read and normalize published public Lever postings."""

from __future__ import annotations

import html
import re
from html.parser import HTMLParser
from urllib.parse import urlparse

import httpx

from app.schemas.opportunities import OpportunityListing

LEVER_POSTINGS_API = "https://api.lever.co/v0/postings"
_TOKEN = re.compile(r"^[A-Za-z0-9_-]{1,80}$")
_JOB_ID = re.compile(r"^[A-Za-z0-9-]{1,80}$")
_MAX_DESCRIPTION_CHARS = 12_000


class LeverSourceError(Exception):
    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


class _TextParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []

    def handle_data(self, data: str) -> None:
        if data.strip():
            self.parts.append(data.strip())


def _plain_text(value: object) -> str:
    if not isinstance(value, str) or not value:
        return ""
    decoded = html.unescape(value)
    parser = _TextParser()
    try:
        parser.feed(decoded)
        parser.close()
    except Exception:
        return re.sub(r"\s+", " ", re.sub(r"<[^>]*>", " ", decoded)).strip()[:_MAX_DESCRIPTION_CHARS]
    return re.sub(r"\s+", " ", " ".join(parser.parts)).strip()[:_MAX_DESCRIPTION_CHARS]


def _string(value: object, limit: int = 300) -> str | None:
    if not isinstance(value, str):
        return None
    cleaned = value.strip()
    return cleaned[:limit] if cleaned else None


def _normalize(site: str, raw: object) -> OpportunityListing | None:
    if not isinstance(raw, dict):
        return None
    job_id = _string(raw.get("id"), 80)
    title = _string(raw.get("text"), 300)
    if not job_id or not _JOB_ID.fullmatch(job_id) or not title:
        return None

    categories = raw.get("categories")
    categories = categories if isinstance(categories, dict) else {}
    location = _string(categories.get("location"), 300)
    teams = [value for key in ("team", "department") if (value := _string(categories.get(key), 120))]
    updated = raw.get("updatedAt") or raw.get("createdAt")
    updated_at = None
    if isinstance(updated, (int, float)) and updated > 0:
        from datetime import datetime, timezone

        updated_at = datetime.fromtimestamp(updated / 1000, tz=timezone.utc).isoformat()
    elif isinstance(updated, str):
        updated_at = updated[:64]

    raw_url = _string(raw.get("hostedUrl"), 2048)
    parsed_url = urlparse(raw_url or "")
    source_url = (
        raw_url
        if parsed_url.scheme == "https" and parsed_url.hostname in {"jobs.lever.co", "jobs.eu.lever.co"}
        else f"https://jobs.lever.co/{site}/{job_id}"
    )
    return OpportunityListing(
        opportunity_id=f"lever:{site.casefold()}:{job_id}",
        provider="lever",
        board_token=site,
        title=title,
        location=location,
        departments=teams,
        source_updated_at=updated_at,
        source_url=source_url,
        description_excerpt=_plain_text(raw.get("descriptionPlain") or raw.get("description")),
        compensation_summary=_compensation(raw),
    )


def _compensation(raw: dict) -> str | None:
    description = _plain_text(raw.get("salaryDescriptionPlain") or raw.get("salaryDescription"))
    if description:
        return description[:500]
    salary = raw.get("salaryRange")
    if not isinstance(salary, dict):
        return None
    minimum = salary.get("min")
    maximum = salary.get("max")
    currency = _string(salary.get("currency"), 12)
    interval = _string(salary.get("interval"), 40)
    if not isinstance(minimum, (int, float)) or not isinstance(maximum, (int, float)):
        return None
    if minimum < 0 or maximum < minimum:
        return None
    if not currency or not interval:
        return None
    return f"{minimum:g}–{maximum:g} {currency} ({interval})"[:500]


async def fetch_lever_board(
    client: httpx.AsyncClient,
    site: str,
    per_board_limit: int = 100,
) -> list[OpportunityListing]:
    """Fetch the first bounded page of public Lever listings for a validated site slug."""
    if not _TOKEN.fullmatch(site):
        raise LeverSourceError("invalid_board_name")
    try:
        response = await client.get(
            f"{LEVER_POSTINGS_API}/{site}",
            params={
                "mode": "json",
                "limit": per_board_limit,
                "skip": 0,
                "state": "published",
                "distributionChannel": "public",
            },
            headers={"Accept": "application/json"},
        )
    except httpx.TimeoutException as exc:
        raise LeverSourceError("source_timeout") from exc
    except httpx.HTTPError as exc:
        raise LeverSourceError("source_unavailable") from exc

    if response.status_code == 404:
        raise LeverSourceError("board_not_found")
    if response.status_code == 429:
        raise LeverSourceError("source_rate_limited")
    if response.status_code >= 400:
        raise LeverSourceError("source_unavailable")
    try:
        payload = response.json()
    except ValueError as exc:
        raise LeverSourceError("invalid_source_response") from exc
    if not isinstance(payload, list):
        raise LeverSourceError("invalid_source_response")
    return [job for raw in payload[:per_board_limit] if (job := _normalize(site, raw)) is not None]
