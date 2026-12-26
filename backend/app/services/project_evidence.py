"""Read a bounded page of public GitHub repositories for user review."""

from urllib.parse import quote

import httpx
from fastapi import HTTPException

from app.schemas.project_evidence import PublicProject, PublicProjectsResponse


async def fetch_public_projects(username: str, transport: httpx.AsyncBaseTransport | None = None) -> PublicProjectsResponse:
    try:
        async with httpx.AsyncClient(timeout=12, transport=transport) as client:
            response = await client.get(
                f"https://api.github.com/users/{quote(username, safe='')}/repos",
                params={"type": "owner", "sort": "pushed", "direction": "desc", "per_page": 30},
                headers={"Accept": "application/vnd.github+json"},
            )
    except httpx.RequestError as exc:
        raise HTTPException(503, "GitHub is unavailable. Try again later.") from exc
    if response.status_code == 404:
        raise HTTPException(404, "GitHub user not found.")
    if response.status_code == 429 or (
        response.status_code == 403 and response.headers.get("x-ratelimit-remaining") == "0"
    ):
        raise HTTPException(429, "GitHub request limit reached. Try again later.")
    if response.status_code != 200:
        raise HTTPException(502, "GitHub returned an unexpected response.")
    try:
        rows = response.json()
        if not isinstance(rows, list):
            raise ValueError("Expected a repository list")
        projects = []
        for row in rows[:30]:
            if not isinstance(row, dict) or row.get("private") or row.get("fork") or row.get("archived"):
                continue
            name = row.get("name")
            if not isinstance(name, str) or not name:
                continue
            projects.append(PublicProject(
                name=name,
                url=f"https://github.com/{quote(username, safe='')}/{quote(name, safe='')}",
                description=row.get("description"),
                language=row.get("language"),
                pushed_at=row.get("pushed_at"),
            ))
    except (ValueError, TypeError) as exc:
        raise HTTPException(502, "GitHub returned an unexpected response.") from exc
    return PublicProjectsResponse(username=username, projects=projects)
