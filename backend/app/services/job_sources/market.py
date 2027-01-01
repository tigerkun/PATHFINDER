"""User-triggered job-search adapters. No background polling or stored results."""

from urllib.parse import urlsplit

import httpx

from app.schemas.opportunities import OpportunityListing

_ADZUNA_COUNTRIES = frozenset("at au be br ca ch de es fr gb in it mx nl nz pl sg us za".split())
_JOOBLE_DOMAINS = {
    "in": "in.jooble.org", "us": "jooble.org", "gb": "uk.jooble.org",
    "de": "de.jooble.org", "ua": "ua.jooble.org",
}


class MarketSourceError(Exception):
    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


def _text(value: object, limit: int) -> str:
    return value.strip()[:limit] if isinstance(value, str) else ""


def _link(value: object) -> str:
    url = _text(value, 2048)
    try:
        parsed = urlsplit(url)
        return url if parsed.scheme == "https" and parsed.hostname and not parsed.username and not parsed.password else ""
    except ValueError:
        return ""


def _payload(response: httpx.Response) -> dict:
    if response.status_code in (401, 403):
        raise MarketSourceError("source_auth_failed")
    if response.status_code == 429:
        raise MarketSourceError("source_rate_limited")
    if response.is_error:
        raise MarketSourceError("source_unavailable")
    try:
        data = response.json()
    except ValueError:
        raise MarketSourceError("invalid_source_response") from None
    if not isinstance(data, dict):
        raise MarketSourceError("invalid_source_response")
    return data


async def search_adzuna(
    client: httpx.AsyncClient, app_id: str, app_key: str, country: str, query: str, location: str
) -> list[OpportunityListing]:
    if not app_id or not app_key:
        raise MarketSourceError("source_not_configured")
    if country not in _ADZUNA_COUNTRIES:
        raise MarketSourceError("unsupported_country")
    params = {"app_id": app_id, "app_key": app_key, "what": query, "results_per_page": "20"}
    if location:
        params["where"] = location
    try:
        response = await client.get(
            f"https://api.adzuna.com/v1/api/jobs/{country}/search/1",
            params=params, headers={"Accept": "application/json"},
        )
    except httpx.HTTPError:
        raise MarketSourceError("source_unavailable") from None
    rows = _payload(response).get("results")
    if not isinstance(rows, list):
        raise MarketSourceError("invalid_source_response")
    jobs = []
    for row in rows[:20]:
        if not isinstance(row, dict):
            continue
        identifier, title, url = str(row.get("id") or ""), _text(row.get("title"), 300), _link(row.get("redirect_url"))
        if not identifier or not title or not url:
            continue
        company = row.get("company") if isinstance(row.get("company"), dict) else {}
        place = row.get("location") if isinstance(row.get("location"), dict) else {}
        jobs.append(OpportunityListing(
            opportunity_id=f"adzuna:{identifier}", provider="adzuna", board_token=country,
            title=title, source_url=url, company_name=_text(company.get("display_name"), 300) or None,
            location=_text(place.get("display_name"), 300) or None,
            source_posted_at=_text(row.get("created"), 64) or None,
            description_excerpt=_text(row.get("description"), 700),
        ))
    return jobs


async def search_jooble(
    client: httpx.AsyncClient, api_key: str, country: str, query: str, location: str
) -> list[OpportunityListing]:
    if not api_key:
        raise MarketSourceError("source_not_configured")
    domain = _JOOBLE_DOMAINS.get(country)
    if not domain:
        raise MarketSourceError("unsupported_country")
    try:
        response = await client.post(
            f"https://{domain}/api/{api_key}",
            json={"keywords": query, "location": location, "page": 1, "ResultOnPage": 20},
        )
    except httpx.HTTPError:
        raise MarketSourceError("source_unavailable") from None
    rows = _payload(response).get("jobs")
    if not isinstance(rows, list):
        raise MarketSourceError("invalid_source_response")
    jobs = []
    for row in rows[:20]:
        if not isinstance(row, dict):
            continue
        identifier, title, url = str(row.get("id") or ""), _text(row.get("title"), 300), _link(row.get("link"))
        if not identifier or not title or not url:
            continue
        jobs.append(OpportunityListing(
            opportunity_id=f"jooble:{identifier}", provider="jooble", board_token=country,
            title=title, source_url=url, company_name=_text(row.get("company"), 300) or None,
            location=_text(row.get("location"), 300) or None,
            source_updated_at=_text(row.get("updated"), 64) or None,
            description_excerpt=_text(row.get("snippet"), 700),
            compensation_summary=_text(row.get("salary"), 500) or None,
        ))
    return jobs
