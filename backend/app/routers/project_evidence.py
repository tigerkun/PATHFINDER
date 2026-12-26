"""Public project suggestions for an explicitly requested role review."""

from typing import Annotated

from fastapi import APIRouter, Path

from app.schemas.project_evidence import PublicProjectsResponse
from app.services.project_evidence import fetch_public_projects

router = APIRouter(prefix="/project-evidence", tags=["Project evidence"])


@router.get("/github/{username}", response_model=PublicProjectsResponse)
async def github_projects(username: Annotated[str, Path(pattern=r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$", max_length=39)]):
    return await fetch_public_projects(username)
