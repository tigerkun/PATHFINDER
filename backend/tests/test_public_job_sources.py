"""Contract tests for public Lever and Ashby job-board adapters."""

import asyncio
import os

import httpx
import pytest
from pydantic import ValidationError
from fastapi.testclient import TestClient

from app.schemas.opportunities import OpportunitySearchRequest
from app.services.job_sources.ashby import AshbySourceError, fetch_ashby_board
from app.services.job_sources.lever import LeverSourceError, fetch_lever_board


def test_search_request_accepts_each_public_board_type_and_requires_one():
    request = OpportunitySearchRequest(
        board_tokens=["stripe"],
        lever_sites=["acme"],
        ashby_boards=["Ashby"],
    )
    assert request.board_tokens == ["stripe"]
    assert request.lever_sites == ["acme"]
    assert request.ashby_boards == ["Ashby"]

    with pytest.raises(ValidationError):
        OpportunitySearchRequest()
    with pytest.raises(ValidationError):
        OpportunitySearchRequest(lever_sites=["../private-host"])


def test_lever_adapter_reads_public_postings_and_builds_safe_source_link():
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.host == "api.lever.co"
        assert request.url.path == "/v0/postings/acme"
        assert request.url.params["state"] == "published"
        assert request.url.params["distributionChannel"] == "public"
        return httpx.Response(
            200,
            json=[
                {
                    "id": "job-123",
                    "text": "Backend Intern",
                    "updatedAt": 1797800000000,
                    "categories": {"location": "Remote, India", "team": "Engineering"},
                    "hostedUrl": "https://jobs.lever.co/acme/job-123",
                    "descriptionPlain": "Build useful APIs",
                    "salaryRange": {
                        "min": 40000,
                        "max": 60000,
                        "currency": "USD",
                        "interval": "per-year-salary",
                    },
                }
            ],
        )

    async def fetch():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            return await fetch_lever_board(client, "acme", 5)

    jobs = asyncio.run(fetch())
    assert jobs[0].provider == "lever"
    assert jobs[0].opportunity_id == "lever:acme:job-123"
    assert jobs[0].source_url == "https://jobs.lever.co/acme/job-123"
    assert jobs[0].description_excerpt == "Build useful APIs"
    assert jobs[0].compensation_summary == "40000–60000 USD (per-year-salary)"


def test_ashby_adapter_drops_unlisted_jobs_and_uses_official_job_url():
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.host == "api.ashbyhq.com"
        assert request.url.path == "/posting-api/job-board/Ashby"
        assert request.url.params["includeCompensation"] == "true"
        return httpx.Response(
            200,
            json={
                "jobs": [
                    {
                        "id": "public-job-1",
                        "title": "Data Analyst Intern",
                        "location": "Bengaluru, India",
                        "department": "Data",
                        "publishedAt": "2026-12-20T10:00:00Z",
                        "jobUrl": "https://jobs.ashbyhq.com/Ashby/public-job-1",
                        "descriptionPlain": "Analyze data",
                        "compensation": {
                            "scrapeableCompensationSalarySummary": "₹8–12 lakh per year"
                        },
                        "isListed": True,
                    },
                    {
                        "id": "private-job-2",
                        "title": "Unlisted role",
                        "isListed": False,
                    },
                ]
            },
        )

    async def fetch():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            return await fetch_ashby_board(client, "Ashby", 5)

    jobs = asyncio.run(fetch())
    assert len(jobs) == 1
    assert jobs[0].provider == "ashby"
    assert jobs[0].title == "Data Analyst Intern"
    assert jobs[0].source_url == "https://jobs.ashbyhq.com/Ashby/public-job-1"
    assert jobs[0].compensation_summary == "₹8–12 lakh per year"


@pytest.mark.parametrize(
    "fetcher,error_type",
    [(fetch_lever_board, LeverSourceError), (fetch_ashby_board, AshbySourceError)],
)
def test_public_board_adapters_report_safe_404(fetcher, error_type):
    def handler(_request: httpx.Request) -> httpx.Response:
        return httpx.Response(404, json={"private": "not surfaced"})

    async def fetch():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            return await fetcher(client, "missing-board")

    with pytest.raises(error_type) as caught:
        asyncio.run(fetch())
    assert caught.value.code == "board_not_found"
    assert "private" not in str(caught.value)


def test_opportunities_route_merges_board_sources_and_reports_partial_failure(monkeypatch):
    os.environ["API_AUTH_KEY"] = "test-key-123456789"
    os.environ["GITHUB_TOKEN"] = "test-token"
    os.environ["GEMINI_API_KEY"] = "test-gemini"
    os.environ["JWT_SECRET_KEY"] = "jwt-secret-for-tests"
    from app.main import app
    from app.schemas.opportunities import OpportunityListing

    def job(provider, board, title):
        return OpportunityListing(
            opportunity_id=f"{provider}:{board}:1",
            provider=provider,
            board_token=board,
            title=title,
            source_url=f"https://jobs.{provider}.example/{board}/1",
        )

    async def fake_greenhouse(_client, board, _limit):
        return [job("greenhouse", board, "Backend Intern")]

    async def fake_lever(_client, _site, _limit):
        raise LeverSourceError("board_not_found")

    async def fake_ashby(_client, board, _limit):
        return [job("ashby", board, "Data Analyst Intern")]

    monkeypatch.setattr("app.routers.opportunities.fetch_greenhouse_board", fake_greenhouse)
    monkeypatch.setattr("app.routers.opportunities.fetch_lever_board", fake_lever)
    monkeypatch.setattr("app.routers.opportunities.fetch_ashby_board", fake_ashby)
    response = TestClient(app).post(
        "/api/v1/opportunities/search",
        json={"board_tokens": ["stripe"], "lever_sites": ["missing"], "ashby_boards": ["Ashby"]},
    )
    assert response.status_code == 200
    body = response.json()
    assert {item["provider"] for item in body["jobs"]} == {"greenhouse", "ashby"}
    assert [source["status"] for source in body["sources"]] == ["success", "error", "success"]
