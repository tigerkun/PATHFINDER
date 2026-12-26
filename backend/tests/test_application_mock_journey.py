"""Exercise tracker confirmation locally without contacting an employer."""

import httpx
import pytest
from fastapi import FastAPI

from app.database import Database
from app.routers import applications


@pytest.mark.asyncio
async def test_mock_application_saved_then_user_confirms_applied(tmp_path, monkeypatch):
    database = Database(db_path=tmp_path / "mock-journey.db")
    monkeypatch.setattr(applications, "db", database)
    app = FastAPI()
    app.include_router(applications.router, prefix="/api/v1")
    try:
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as client:
            created = await client.post("/api/v1/applications", json={
                "resume_id": "mock-resume",
                "job_description": "Mock backend internship for local testing only.",
                "company": "Example Company",
                "role": "Backend Intern",
            })
            assert created.status_code == 200
            card = created.json()
            assert card["status"] == "saved"
            assert card["applied_at"] is None

            path = f"/api/v1/applications/{card['application_id']}"
            confirmed = await client.patch(path, json={"status": "applied"})
            assert confirmed.status_code == 200
            assert confirmed.json()["status"] == "applied"
            assert confirmed.json()["applied_at"]

            detail = await client.get(path)
            assert detail.status_code == 200
            assert detail.json()["job_content"] == "Mock backend internship for local testing only."
    finally:
        await database.close()
