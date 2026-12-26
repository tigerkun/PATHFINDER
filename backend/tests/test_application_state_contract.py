"""Application tracking should distinguish saving work from submitting it."""

import inspect

import pytest

from app.mcp_server.tools.create_application import create_application
from app.database import Database
from app.routers import resumes
from app.schemas.applications import ApplicationStatus, ManualApplicationCreate


def test_manual_application_request_defaults_to_saved() -> None:
    request = ManualApplicationCreate(
        resume_id="resume-1",
        job_description="Software engineer role",
    )

    assert request.status is ApplicationStatus.saved


def test_mcp_application_tool_defaults_to_saved() -> None:
    default_status = inspect.signature(create_application).parameters["status"].default

    assert default_status is ApplicationStatus.saved


@pytest.mark.asyncio
async def test_tailoring_creates_saved_tracker_record(monkeypatch) -> None:
    calls: list[dict] = []

    async def capture_application(**kwargs) -> None:
        calls.append(kwargs)

    monkeypatch.setattr(resumes.db, "create_application", capture_application)

    await resumes._auto_create_tracker_application(
        job_id="job-1",
        tailored_resume_id="tailored-1",
        master_resume_id="resume-1",
        job={"company": "Example Co"},
        title="Software Engineer",
    )

    assert len(calls) == 1
    assert calls[0]["status"] == "saved"
    assert calls[0]["resume_id"] == "tailored-1"


@pytest.mark.asyncio
async def test_tracker_dates_require_applied_status(tmp_path) -> None:
    database = Database(db_path=tmp_path / "tracker.db")
    try:
        saved = await database.create_application(job_id="job-1", resume_id="resume-1")
        assert saved["status"] == "saved"
        assert saved["applied_at"] is None

        interview = await database.update_application(
            saved["application_id"], {"status": "interview"}
        )
        assert interview["applied_at"] is None

        other = await database.create_application(job_id="job-2", resume_id="resume-1")
        await database.bulk_update_applications([other["application_id"]], "rejected")
        assert (await database.get_application(other["application_id"]))["applied_at"] is None

        await database.bulk_update_applications([other["application_id"]], "applied")
        assert (await database.get_application(other["application_id"]))["applied_at"]
    finally:
        await database.close()
