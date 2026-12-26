import pytest
from fastapi import HTTPException

from app.ai_limits import MAX_JOB_CHARACTERS
from app.routers import jobs
from app.schemas.models import JobUploadRequest


@pytest.mark.asyncio
async def test_job_upload_rejects_oversized_text_before_storage(monkeypatch):
    async def unexpected_write(**_kwargs):
        raise AssertionError("Oversized text must not be stored")

    monkeypatch.setattr(jobs.db, "create_jobs", unexpected_write)
    with pytest.raises(HTTPException) as caught:
        await jobs.upload_job_descriptions(JobUploadRequest(
            job_descriptions=["x" * (MAX_JOB_CHARACTERS + 1)]
        ))
    assert caught.value.status_code == 422
    assert "xxx" not in caught.value.detail
