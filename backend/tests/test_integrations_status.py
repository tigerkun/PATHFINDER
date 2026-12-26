import os

from fastapi.testclient import TestClient

os.environ["API_AUTH_KEY"] = "test-key-123456789"
os.environ["GITHUB_TOKEN"] = "test-token"
os.environ["GEMINI_API_KEY"] = "test-gemini"
os.environ["JWT_SECRET_KEY"] = "jwt-secret-for-tests"

from app.config import settings  # noqa: E402
from app.main import app  # noqa: E402

client = TestClient(app)
AUTH = {"X-API-Key": "test-key-123456789"}


def test_integration_status_requires_auth():
    response = client.get("/api/v1/integrations/status")
    assert response.status_code == 401


def test_integration_status_redacts_secrets_and_reports_setup(monkeypatch):
    monkeypatch.setattr(settings, "firecrawl_api_key", "test-private-firecrawl-value")
    response = client.get("/api/v1/integrations/status", headers=AUTH)

    assert response.status_code == 200
    assert "test-private-firecrawl-value" not in response.text
    statuses = {item["id"]: item for item in response.json()["integrations"]}
    assert statuses["firecrawl_company_research"]["state"] == "configured"
    assert statuses["public_ats_boards"]["state"] == "configured"
    assert statuses["linkedin_naukri_internshala"]["state"] == "planned"

