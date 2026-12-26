"""Contract tests for the public Greenhouse job-board adapter."""

import asyncio

import httpx
import pytest
from pydantic import ValidationError

from app.schemas.opportunities import OpportunitySearchRequest
from app.services.job_sources.greenhouse import (
    GreenhouseSourceError,
    fetch_greenhouse_board,
)


def test_search_request_deduplicates_tokens_and_rejects_invalid_tokens():
    request = OpportunitySearchRequest(board_tokens=["stripe", " Stripe "])
    assert request.board_tokens == ["stripe"]

    with pytest.raises(ValidationError):
        OpportunitySearchRequest(board_tokens=["../private-host"])


def test_fetch_greenhouse_board_normalizes_safe_public_listing():
    seen_urls: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen_urls.append(str(request.url))
        assert request.url.host == "boards-api.greenhouse.io"
        assert request.url.params["content"] == "true"
        return httpx.Response(
            200,
            json={
                "jobs": [
                    {
                        "id": 123,
                        "title": "Backend Intern",
                        "updated_at": "2026-12-20T10:00:00Z",
                        "location": {"name": "Remote, India"},
                        "departments": [{"name": "Engineering"}],
                        "absolute_url": "https://attacker.example/apply",
                        "content": "&amp;lt;p&amp;gt;Build APIs&amp;lt;/p&amp;gt;",
                    }
                ]
            },
        )

    async def fetch():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            return await fetch_greenhouse_board(client, "stripe")

    jobs = asyncio.run(fetch())
    assert len(seen_urls) == 1
    assert jobs[0].title == "Backend Intern"
    assert jobs[0].location == "Remote, India"
    assert jobs[0].departments == ["Engineering"]
    assert jobs[0].source_url == "https://boards.greenhouse.io/stripe/jobs/123"
    assert jobs[0].description_excerpt == "Build APIs"


def test_fetch_greenhouse_board_reports_safe_error_codes():
    def handler(_request: httpx.Request) -> httpx.Response:
        return httpx.Response(404, json={"private": "details are not returned"})

    async def fetch():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            return await fetch_greenhouse_board(client, "missing-board")

    with pytest.raises(GreenhouseSourceError) as caught:
        asyncio.run(fetch())
    assert caught.value.code == "board_not_found"
    assert "private" not in str(caught.value)
