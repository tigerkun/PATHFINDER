"""Read and normalize public Greenhouse Job Board listings."""

from __future__ import annotations

import html
import re
from html.parser import HTMLParser
from typing import Any

import httpx

from app.schemas.opportunities import OpportunityListing

GREENHOUSE_BOARDS_API = "https://boards-api.greenhouse.io/v1/boards"
_MAX_DESCRIPTION_CHARS = 12_000


class GreenhouseSourceError(Exception):
    """A safe, stable source error that does not expose provider response data."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


class _PlainTextParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []

    def handle_data(self, data: str) -> None:
        if data.strip():
            self.parts.append(data.strip())


def _description_text(value: Any) -> str:
    if not isinstance(value, str) or not value:
        return ""

    decoded = value
    for _ in range(2):
        next_value = html.unescape(decoded)
        if next_value == decoded:
            break
        decoded = next_value

    parser = _PlainTextParser()
    try:
        parser.feed(decoded)
        parser.close()
    except Exception:
        return re.sub(r"\s+", " ", decoded).strip()[:_MAX_DESCRIPTION_CHARS]
    return re.sub(r"\s+", " ", " ".join(parser.parts)).strip()[:_MAX_DESCRIPTION_CHARS]


def _string(value: Any, limit: int = 300) -> str | None:
    if not isinstance(value, str):
        return None
    cleaned = value.strip()
    return cleaned[:limit] if cleaned else None


def _normalize_job(board_token: str, raw: Any) -> OpportunityListing | None:
    if not isinstance(raw, dict):
        return None

    raw_id = raw.get("id")
    if isinstance(raw_id, int) and raw_id > 0:
        job_id = str(raw_id)
    elif isinstance(raw_id, str) and raw_id.isdigit() and int(raw_id) > 0:
        job_id = raw_id
    else:
        return None

    title = _string(raw.get("title"), 300)
    if not title:
        return None

    location_value = raw.get("location")
    location = _string(location_value.get("name"), 300) if isinstance(location_value, dict) else None
    departments = raw.get("departments")
    department_names = [
        name
        for entry in departments or []
        if isinstance(entry, dict) and (name := _string(entry.get("name"), 120))
    ] if isinstance(departments, list) else []

    # Construct a trusted HTTPS source URL from the validated token and numeric ID.
    source_url = f"https://boards.greenhouse.io/{board_token}/jobs/{job_id}"

    return OpportunityListing(
        opportunity_id=f"greenhouse:{board_token.casefold()}:{job_id}",
        provider="greenhouse",
        board_token=board_token,
        title=title,
        location=location,
        departments=department_names,
        source_updated_at=_string(raw.get("updated_at"), 64),
        source_url=source_url,
        description_excerpt=_description_text(raw.get("content")),
    )


async def fetch_greenhouse_board(
    client: httpx.AsyncClient,
    board_token: str,
    per_board_limit: int = 100,
) -> list[OpportunityListing]:
    """Fetch one board. The hostname is constant; board token is schema-validated."""
    url = f"{GREENHOUSE_BOARDS_API}/{board_token}/jobs"
    try:
        response = await client.get(
            url,
            params={"content": "true"},
            headers={"Accept": "application/json"},
        )
    except httpx.TimeoutException as exc:
        raise GreenhouseSourceError("source_timeout") from exc
    except httpx.HTTPError as exc:
        raise GreenhouseSourceError("source_unavailable") from exc

    if response.status_code == 404:
        raise GreenhouseSourceError("board_not_found")
    if response.status_code == 429:
        raise GreenhouseSourceError("source_rate_limited")
    if response.status_code >= 400:
        raise GreenhouseSourceError("source_unavailable")

    try:
        payload = response.json()
    except ValueError as exc:
        raise GreenhouseSourceError("invalid_source_response") from exc

    jobs = payload.get("jobs") if isinstance(payload, dict) else None
    if not isinstance(jobs, list):
        raise GreenhouseSourceError("invalid_source_response")

    normalized: list[OpportunityListing] = []
    for raw in jobs[:per_board_limit]:
        listing = _normalize_job(board_token, raw)
        if listing is not None:
            normalized.append(listing)
    return normalized
