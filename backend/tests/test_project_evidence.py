import asyncio

import httpx
import pytest
from fastapi import HTTPException
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routers.project_evidence import router
from app.services.project_evidence import fetch_public_projects


def test_public_projects_are_bounded_and_exclude_forks_and_archives():
    def respond(request):
        if request.url.path == "/repos/octocat/project/languages":
            return httpx.Response(200, json={"Python": 800, "HTML": 200})
        if request.url.path == "/repos/octocat/project/git/trees/HEAD":
            return httpx.Response(200, json={"tree": [{"type": "blob", "path": "tests/test_app.py"}, {"type": "blob", "path": "README.md"}]})
        assert request.url.path == "/users/octocat/repos"
        assert request.url.params["per_page"] == "30"
        return httpx.Response(200, json=[
            {"name": "project", "language": "Python", "description": "A project", "pushed_at": "2026-01-01T00:00:00Z"},
            {"name": "fork", "fork": True},
            {"name": "archived", "archived": True},
            {"name": "private", "private": True},
        ])

    result = asyncio.run(fetch_public_projects("octocat", httpx.MockTransport(respond)))
    assert [project.name for project in result.projects] == ["project"]
    assert result.projects[0].url == "https://github.com/octocat/project"
    assert result.projects[0].language == "Python"
    assert result.projects[0].languages == {"Python": 800, "HTML": 200}
    assert result.projects[0].structure == {"readme": True, "tests": True, "automation": False}


@pytest.mark.parametrize("upstream,expected", [(404, 404), (403, 502), (429, 429), (500, 502)])
def test_provider_errors_are_reported(upstream, expected):
    transport = httpx.MockTransport(lambda _request: httpx.Response(upstream))
    with pytest.raises(HTTPException) as error:
        asyncio.run(fetch_public_projects("octocat", transport))
    assert error.value.status_code == expected


def test_malformed_provider_response_is_reported():
    transport = httpx.MockTransport(lambda _request: httpx.Response(200, json={"unexpected": True}))
    with pytest.raises(HTTPException) as error:
        asyncio.run(fetch_public_projects("octocat", transport))
    assert error.value.status_code == 502


def test_rate_limited_403_is_reported():
    transport = httpx.MockTransport(lambda _request: httpx.Response(403, headers={"x-ratelimit-remaining": "0"}))
    with pytest.raises(HTTPException) as error:
        asyncio.run(fetch_public_projects("octocat", transport))
    assert error.value.status_code == 429


def test_invalid_username_is_rejected_before_lookup(monkeypatch):
    async def unexpected_lookup(_username):
        pytest.fail("Invalid usernames must not trigger a lookup")

    monkeypatch.setattr("app.routers.project_evidence.fetch_public_projects", unexpected_lookup)
    app = FastAPI()
    app.include_router(router)
    assert TestClient(app).get("/project-evidence/github/not_a_username").status_code == 422
