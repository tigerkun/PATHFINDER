from app.schemas.models import JobUploadRequest
from pathlib import Path
from uuid import uuid4
from pydantic import ValidationError
import pytest


def test_job_upload_accepts_bounded_source_context() -> None:
    request = JobUploadRequest(
        job_descriptions=['Reviewed job description'],
        resume_id='resume-1',
        source_context={
            'provider': 'greenhouse',
            'board_token': 'acme',
            'source_url': 'https://boards.greenhouse.io/acme/jobs/42',
        },
    )

    assert request.source_context == {
        'provider': 'greenhouse',
        'board_token': 'acme',
        'source_url': 'https://boards.greenhouse.io/acme/jobs/42',
    }


@pytest.mark.parametrize("url", [
    "http://boards.greenhouse.io/acme/jobs/42",
    "https://boards.greenhouse.io.evil.example/acme",
    "https://user@boards.greenhouse.io/acme",
    "javascript:alert(1)",
])
def test_source_context_rejects_untrusted_urls(url: str) -> None:
    with pytest.raises(ValidationError):
        JobUploadRequest(job_descriptions=["Reviewed"], source_context={
            "provider": "greenhouse", "board_token": "acme", "source_url": url,
        })


def test_source_context_requires_one_description() -> None:
    with pytest.raises(ValidationError):
        JobUploadRequest(job_descriptions=["one", "two"], source_context={
            "provider": "greenhouse", "board_token": "acme",
            "source_url": "https://boards.greenhouse.io/acme/jobs/42",
        })


@pytest.mark.parametrize("provider", ["adzuna", "jooble"])
def test_aggregator_source_context_retains_listing_link(provider):
    context = {
        "provider": provider, "board_token": "in",
        "source_url": "https://example.com/jobs/42", "title": "Developer",
    }
    assert JobUploadRequest(job_descriptions=["Reviewed role"], source_context=context).source_context == context


@pytest.mark.asyncio
async def test_source_context_survives_job_upload_and_saved_card(monkeypatch):
    from app.database import Database
    from app.routers import jobs, resumes

    directory = Path(__file__).parent / f".source-test-{uuid4().hex}"
    directory.mkdir()
    path = directory / "source.db"
    database = Database(db_path=path)
    monkeypatch.setattr(jobs, "db", database)
    monkeypatch.setattr(resumes, "db", database)
    context = {
        "provider": "greenhouse", "board_token": "acme",
        "source_url": "https://boards.greenhouse.io/acme/jobs/42",
        "title": "Backend Intern",
    }
    try:
        response = await jobs.upload_job_descriptions(JobUploadRequest(
            job_descriptions=["Reviewed job description"], resume_id="master-1",
            source_context=context,
        ))
        job = await database.get_job(response.job_id[0])
        assert job["source_context"] == context
        await resumes._auto_create_tracker_application(
            job_id=response.job_id[0], tailored_resume_id="tailored-1",
            master_resume_id="master-1", job=job, title="Tailored resume",
        )
        cards = await database.list_applications()
        assert cards[0]["status"] == "saved"
        assert cards[0]["role"] == "Backend Intern"
        assert context["source_url"] in cards[0]["notes"]
    finally:
        await database.close()
        path.unlink(missing_ok=True)
        directory.rmdir()
