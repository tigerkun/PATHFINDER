import json
import asyncio
from types import SimpleNamespace

import httpx
import pytest

from app.domain.prediction import map_profile_fetch_error
from services.ai_service import AIService
from services.github_service import GitHubService


def test_map_profile_fetch_error_variants():
    assert map_profile_fetch_error("GitHub user 'abc' not found") == (404, "PROFILE_NOT_FOUND")
    assert map_profile_fetch_error("GitHub API timed out. Please try again.") == (504, "GITHUB_TIMEOUT")
    assert map_profile_fetch_error("Invalid GitHub Token. Check your .env file.") == (502, "GITHUB_AUTH_FAILED")
    assert map_profile_fetch_error("Network error: boom") == (503, "GITHUB_NETWORK_ERROR")
    assert map_profile_fetch_error("some other upstream failure") == (502, "GITHUB_UPSTREAM_ERROR")


def test_github_service_timeout(monkeypatch):
    class FakeAsyncClient:
        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, *args, **kwargs):
            raise httpx.TimeoutException("timeout")

    monkeypatch.setattr("services.github_service.httpx.AsyncClient", lambda *a, **k: FakeAsyncClient())
    monkeypatch.setenv("GITHUB_TOKEN", "x")
    result = asyncio.run(GitHubService().fetch_all("octocat"))
    assert result["error"] == "GitHub API timed out. Please try again."


def test_github_service_network_error(monkeypatch):
    class FakeAsyncClient:
        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, *args, **kwargs):
            raise httpx.RequestError("offline", request=httpx.Request("POST", "https://api.github.com/graphql"))

    monkeypatch.setattr("services.github_service.httpx.AsyncClient", lambda *a, **k: FakeAsyncClient())
    monkeypatch.setenv("GITHUB_TOKEN", "x")
    result = asyncio.run(GitHubService().fetch_all("octocat"))
    assert "Network error:" in result["error"]


def test_github_service_user_not_found(monkeypatch):
    class FakeResponse:
        status_code = 200

        @staticmethod
        def json():
            return {"errors": [{"message": "Could not resolve to a User with the login of 'missing'."}]}

    class FakeAsyncClient:
        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, *args, **kwargs):
            return FakeResponse()

    monkeypatch.setattr("services.github_service.httpx.AsyncClient", lambda *a, **k: FakeAsyncClient())
    monkeypatch.setenv("GITHUB_TOKEN", "x")
    result = asyncio.run(GitHubService().fetch_all("missing"))
    assert result["error"] == "GitHub user 'missing' not found"


@pytest.mark.asyncio
async def test_ai_service_invalid_json(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")

    class FakeResponse:
        text = "not-json-response"

    class FakeModels:
        async def generate_content(self, **kwargs):
            assert kwargs["model"] == AIService.MODEL_NAME
            assert kwargs["config"]["response_mime_type"] == "application/json"
            return FakeResponse()

    fake_client = SimpleNamespace(aio=SimpleNamespace(models=FakeModels()))
    monkeypatch.setattr("services.ai_service.genai", SimpleNamespace(Client=lambda **kwargs: fake_client))

    ai = AIService()
    result = await ai.analyze({"a": 1}, {"cgpa": 8})
    assert "error" in result
    assert "required report schema" in result["error"]
    assert "recommended_role" not in result


@pytest.mark.asyncio
async def test_ai_service_accepts_valid_structured_report(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")

    valid_report = {
        "recommended_role": {"title": "Backend Engineer", "definition": "test", "scope": "test", "confidence": 80},
        "alternative_roles": [],
        "indian_salary": {"fresher": "₹4-8 LPA", "mid": "₹10-18 LPA", "senior": "₹20-35 LPA"},
        "match_pct": 75,
        "profile_score": {"overall": 70, "activity": 70, "diversity": 70, "open_source": 70, "consistency": 70},
        "strengths": ["Strong skills"],
        "gaps": ["Some gaps"],
        "action_items": ["Improve"],
        "roadmap": [{"phase": "1", "weeks": "1-2", "focus": "test", "tasks": [], "milestone": "test"}],
        "top_companies": ["Company"],
        "verdict": "Good candidate"
    }

    class FakeResponse:
        text = json.dumps(valid_report, ensure_ascii=False)

    class FakeModels:
        async def generate_content(self, **kwargs):
            return FakeResponse()

    fake_client = SimpleNamespace(aio=SimpleNamespace(models=FakeModels()))
    monkeypatch.setattr("services.ai_service.genai", SimpleNamespace(Client=lambda **kwargs: fake_client))

    ai = AIService()
    result = await ai.analyze({"a": 1}, {"cgpa": 8})
    assert result["recommended_role"]["title"] == "Backend Engineer"
    assert result["verdict"] == "Good candidate"
    assert "profile_score" in result
