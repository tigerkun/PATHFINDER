import json

import httpx
import pytest
from pydantic import ValidationError

from app.schemas.opportunities import OpportunitySearchRequest
from app.services.job_sources.market import MarketSourceError, search_adzuna, search_jooble


@pytest.mark.asyncio
async def test_adzuna_normalizes_results_and_limits_description():
    def handler(request):
        assert request.url.path == "/v1/api/jobs/in/search/1"
        assert request.url.params["what"] == "developer"
        assert request.url.params["where"] == "Pune"
        return httpx.Response(200, json={"results": [
            {"id": "42", "title": "Developer", "redirect_url": "https://example.com/job/42",
             "company": {"display_name": "Acme"}, "location": {"display_name": "Pune"},
             "description": "x" * 500, "created": "2026-12-01"},
            {"id": "43", "title": "Invalid", "redirect_url": "http://example.com/43"},
        ]})

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        jobs = await search_adzuna(client, "id", "key", "in", "developer", "Pune")
    assert len(jobs) == 1
    assert jobs[0].company_name == "Acme"
    assert jobs[0].source_posted_at == "2026-12-01"
    assert jobs[0].source_updated_at is None
    assert len(jobs[0].description_excerpt) == 150


@pytest.mark.asyncio
async def test_jooble_uses_regional_domain_and_preserves_source():
    def handler(request):
        assert request.url.host == "uk.jooble.org"
        assert json.loads(request.content)["location"] == "London"
        return httpx.Response(200, json={"jobs": [
            {"id": 12, "title": "Engineer", "link": "https://example.com/12",
             "company": "Acme", "salary": "GBP 50,000", "snippet": "Role"},
        ]})

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        jobs = await search_jooble(client, "key", "gb", "engineer", "London")
    assert jobs[0].provider == "jooble"
    assert jobs[0].compensation_summary == "GBP 50,000"


@pytest.mark.asyncio
async def test_missing_configuration_and_rate_limit_are_reported():
    async with httpx.AsyncClient(transport=httpx.MockTransport(lambda _: httpx.Response(429))) as client:
        with pytest.raises(MarketSourceError, match="source_not_configured"):
            await search_adzuna(client, "", "", "in", "engineer", "")
        with pytest.raises(MarketSourceError, match="source_rate_limited"):
            await search_jooble(client, "key", "us", "engineer", "New York")


def test_market_search_requires_query_and_location_for_fallback():
    assert OpportunitySearchRequest(market_provider="adzuna", query="engineer")
    with pytest.raises(ValidationError):
        OpportunitySearchRequest(market_provider="auto", query="engineer")
    with pytest.raises(ValidationError):
        OpportunitySearchRequest(market_provider="jooble", location="London")


@pytest.mark.asyncio
async def test_auto_falls_back_only_for_matching_countries(monkeypatch):
    from starlette.requests import Request
    from app.config import settings
    from app.routers import opportunities

    calls = []

    async def adzuna(*_args):
        calls.append("adzuna")
        raise MarketSourceError("source_rate_limited")

    async def jooble(*_args):
        calls.append("jooble")
        return []

    monkeypatch.setattr(opportunities, "search_adzuna", adzuna)
    monkeypatch.setattr(opportunities, "search_jooble", jooble)
    monkeypatch.setattr(opportunities, "check_rate_limit", lambda _: (True, 1, 0))
    monkeypatch.setattr(opportunities, "get_client_ip", lambda _: "test")
    monkeypatch.setattr(settings, "adzuna_country", "in")
    monkeypatch.setattr(settings, "jooble_country", "us")
    request = Request({"type": "http", "headers": []})
    payload = OpportunitySearchRequest(market_provider="auto", query="engineer", location="Pune")
    result = await opportunities.search_public_opportunities(payload, request)
    assert calls == ["adzuna"]
    assert result.sources[-1].error_code == "country_mismatch"
    monkeypatch.setattr(settings, "jooble_country", "in")
    result = await opportunities.search_public_opportunities(payload, request)
    assert calls == ["adzuna", "adzuna", "jooble"]
    assert result.sources[-1].status == "success"
