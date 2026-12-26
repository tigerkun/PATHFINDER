"""Small Firecrawl search adapter for company research evidence."""

from __future__ import annotations

from datetime import datetime
from urllib.parse import urlparse

import httpx

from app.schemas.company_research import CompanyResearchResult

FIRECRAWL_SEARCH_URL = "https://api.firecrawl.dev/v2/search"
MAX_RESULTS = 10
MAX_SNIPPET_CHARS = 700


class CompanyResearchError(Exception):
    """Safe provider error code for the API layer."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


def _text(value: object, limit: int) -> str:
    return value.strip()[:limit] if isinstance(value, str) else ""


def _published_at(raw: dict) -> str | None:
    metadata = raw.get("metadata")
    metadata = metadata if isinstance(metadata, dict) else {}
    value = raw.get("publishedTime") or metadata.get("publishedTime")
    if not isinstance(value, str) or len(value) > 64:
        return None
    try:
        datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None
    return value


def _normalize_result(raw: object) -> CompanyResearchResult | None:
    if not isinstance(raw, dict):
        return None
    title = _text(raw.get("title"), 300)
    url = _text(raw.get("url"), 2048)
    try:
        parsed = urlparse(url)
        hostname = parsed.hostname
    except ValueError:
        return None
    if not title or parsed.scheme != "https" or not hostname or parsed.username or parsed.password:
        return None
    return CompanyResearchResult(
        title=title,
        url=url,
        snippet=_text(raw.get("description") or raw.get("markdown"), MAX_SNIPPET_CHARS),
        source_domain=hostname.casefold(),
        published_at=_published_at(raw),
    )


async def search_company_web(
    client: httpx.AsyncClient,
    api_key: str,
    query: str,
) -> list[CompanyResearchResult]:
    """Return at most ten HTTPS-linked search results from Firecrawl."""
    try:
        response = await client.post(
            FIRECRAWL_SEARCH_URL,
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={"query": query, "limit": MAX_RESULTS},
        )
    except httpx.TimeoutException as exc:
        raise CompanyResearchError("provider_timeout") from exc
    except httpx.HTTPError as exc:
        raise CompanyResearchError("provider_unavailable") from exc

    if response.status_code == 401 or response.status_code == 403:
        raise CompanyResearchError("provider_auth_failed")
    if response.status_code == 429:
        raise CompanyResearchError("provider_rate_limited")
    if response.status_code >= 400:
        raise CompanyResearchError("provider_unavailable")
    try:
        payload = response.json()
    except ValueError as exc:
        raise CompanyResearchError("invalid_provider_response") from exc

    if not isinstance(payload, dict) or payload.get("success") is False:
        raise CompanyResearchError("invalid_provider_response")
    data = payload.get("data")
    raw_results = data.get("web") if isinstance(data, dict) else data
    if not isinstance(raw_results, list):
        raise CompanyResearchError("invalid_provider_response")
    return [
        result
        for raw in raw_results[:MAX_RESULTS]
        if (result := _normalize_result(raw)) is not None
    ]
