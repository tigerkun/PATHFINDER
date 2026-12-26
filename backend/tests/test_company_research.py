import os

import httpx
import pytest
from fastapi.testclient import TestClient

os.environ["API_AUTH_KEY"] = "test-key-123456789"
os.environ["GITHUB_TOKEN"] = "test-token"
os.environ["GEMINI_API_KEY"] = "test-gemini"
os.environ["JWT_SECRET_KEY"] = "jwt-secret-for-tests"

from app.config import settings  # noqa: E402
from app.main import app  # noqa: E402
from app.schemas.company_research import CompanyResearchResult  # noqa: E402
from app.services.company_research import search_company_web  # noqa: E402

client = TestClient(app)
AUTH = {"X-API-Key": "test-key-123456789"}


@pytest.mark.asyncio
async def test_firecrawl_adapter_normalizes_and_bounds_results():
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url == "https://api.firecrawl.dev/v2/search"
        assert request.headers["Authorization"] == "Bearer server-secret"
        assert request.read().decode().find('"limit":10') >= 0
        return httpx.Response(
            200,
            json={
                "success": True,
                "data": {
                    "web": [
                        {"title": "Acme careers", "url": "https://acme.example/jobs", "description": "Roles"},
                        {"title": "Unsafe", "url": "http://bad.example/path", "description": "Drop"},
                        {"title": "Malformed", "url": "https://[invalid"},
                        {"title": "Credentials", "url": "https://user:pass@bad.example/"},
                    ]
                },
            },
        )

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as provider_client:
        results = await search_company_web(provider_client, "server-secret", "Acme careers")
    assert results == [
        CompanyResearchResult(
            title="Acme careers",
            url="https://acme.example/jobs",
            snippet="Roles",
            source_domain="acme.example",
        )
    ]


def test_company_research_returns_cited_results_and_limitations(monkeypatch):
    monkeypatch.setattr(settings, "firecrawl_api_key", "test-firecrawl-secret")

    async def fake_search(_client, api_key, query):
        assert api_key == "test-firecrawl-secret"
        assert '"Acme" company' in query
        return [
            CompanyResearchResult(
                title="Acme careers", url="https://acme.example/careers", snippet="Open roles", source_domain="acme.example"
            )
        ]

    monkeypatch.setattr("app.routers.companies.search_company_web", fake_search)
    response = client.post("/api/v1/companies/research", json={"company": "Acme"}, headers=AUTH)
    assert response.status_code == 200
    body = response.json()
    assert body["results"][0]["url"] == "https://acme.example/careers"
    assert body["groups"]["openings"] == body["results"]
    assert body["groups"]["pay"] == []
    assert any("not a complete list" in item for item in body["limitations"])
    assert "test-firecrawl-secret" not in response.text


def test_company_research_explains_missing_runtime_provider(monkeypatch):
    monkeypatch.setattr(settings, "firecrawl_api_key", "")
    response = client.post("/api/v1/companies/research", json={"company": "Acme"}, headers=AUTH)
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "RESEARCH_PROVIDER_NOT_CONFIGURED"


def test_company_research_requires_company_name():
    response = client.post("/api/v1/companies/research", json={"company": " "}, headers=AUTH)
    assert response.status_code == 422
