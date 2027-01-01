"""Tests for Supabase Auth JWT verification and /api/v1/auth endpoints."""

from datetime import datetime, timedelta, timezone

import jwt
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

TEST_SUPABASE_URL = "https://example.supabase.co"
TEST_JWT_SECRET = "super-secret-supabase-jwt-key-at-least-32-bytes!"


def _make_token(
    *,
    secret: str = TEST_JWT_SECRET,
    sub: str = "user-123",
    email: str = "student@example.com",
    aud: str = "authenticated",
    iss: str = f"{TEST_SUPABASE_URL}/auth/v1",
    exp_offset_seconds: int = 300,
    provider: str = "google",
) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": sub,
        "email": email,
        "role": "authenticated",
        "aud": aud,
        "iss": iss,
        "exp": now + timedelta(seconds=exp_offset_seconds),
        "app_metadata": {"provider": provider},
        "user_metadata": {"full_name": "Test Student"},
    }
    return jwt.encode(payload, secret, algorithm="HS256")


def test_auth_me_requires_bearer_token(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", TEST_SUPABASE_URL)
    monkeypatch.setenv("SUPABASE_JWT_SECRET", TEST_JWT_SECRET)

    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401


def test_auth_me_accepts_valid_google_supabase_jwt(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", TEST_SUPABASE_URL)
    monkeypatch.setenv("SUPABASE_JWT_SECRET", TEST_JWT_SECRET)
    token = _make_token()

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["authenticated"] is True
    assert body["user"]["id"] == "user-123"
    assert body["user"]["email"] == "student@example.com"
    assert body["user"]["provider"] == "google"


def test_auth_me_rejects_expired_token(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", TEST_SUPABASE_URL)
    monkeypatch.setenv("SUPABASE_JWT_SECRET", TEST_JWT_SECRET)
    token = _make_token(exp_offset_seconds=-60)

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 401


def test_auth_me_rejects_wrong_audience(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", TEST_SUPABASE_URL)
    monkeypatch.setenv("SUPABASE_JWT_SECRET", TEST_JWT_SECRET)
    token = _make_token(aud="wrong-audience")

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 401


def test_auth_config_exposes_flags_only(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", TEST_SUPABASE_URL)
    monkeypatch.setenv("SUPABASE_JWT_SECRET", TEST_JWT_SECRET)

    response = client.get("/api/v1/auth/config")
    assert response.status_code == 200
    assert response.json() == {
        "supabase_configured": True,
        "google_oauth_enabled": True,
    }
    assert TEST_JWT_SECRET not in response.text
