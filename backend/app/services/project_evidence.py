"""Read a bounded page of public GitHub repositories for user review."""

import asyncio
import os
import time
from urllib.parse import quote

import httpx
from fastapi import HTTPException

from app.schemas.project_evidence import PublicProject, PublicProjectsResponse

# Reuse successful public metadata within a process. Never cache failed lookups.
_public_cache: dict[str, tuple[float, PublicProjectsResponse]] = {}
_CACHE_SECONDS = 300
_CACHE_SIZE = 128


def _github_headers() -> dict[str, str]:
    headers = {"Accept": "application/vnd.github+json"}
    token = os.getenv("GITHUB_TOKEN", "").strip()
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers


async def fetch_public_projects(username: str, transport: httpx.AsyncBaseTransport | None = None) -> PublicProjectsResponse:
    cache_key = username.casefold()
    if transport is None:
        now = time.monotonic()
        cached = _public_cache.get(cache_key)
        if cached and now - cached[0] < _CACHE_SECONDS:
            return cached[1].model_copy(deep=True)
        if cached:
            _public_cache.pop(cache_key, None)
    try:
        async with httpx.AsyncClient(timeout=12, transport=transport) as client:
            response = await client.get(
                f"https://api.github.com/users/{quote(username, safe='')}/repos",
                params={"type": "owner", "sort": "pushed", "direction": "desc", "per_page": 30},
                headers=_github_headers(),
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
                stars=max(0, int(row.get("stargazers_count") or 0)),
                size_kb=max(0, int(row.get("size") or 0)),
            ))
    except (ValueError, TypeError) as exc:
        raise HTTPException(502, "GitHub returned an unexpected response.") from exc
    # Bound additional requests. Language byte counts describe composition, not quality.
    async with httpx.AsyncClient(timeout=12, transport=transport) as client:
        async def languages(project: PublicProject) -> None:
            try:
                response = await client.get(
                    f"https://api.github.com/repos/{quote(username, safe='')}/{quote(project.name, safe='')}/languages"
                )
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, dict):
                        project.languages = {
                            key: value for key, value in data.items()
                            if isinstance(key, str) and isinstance(value, int) and value > 0
                        }
            except (httpx.RequestError, ValueError):
                pass
        async def structure(project: PublicProject) -> None:
            try:
                response = await client.get(
                    f"https://api.github.com/repos/{quote(username, safe='')}/{quote(project.name, safe='')}/git/trees/HEAD",
                    params={"recursive": "1"},
                )
                if response.status_code != 200:
                    return
                data = response.json()
                if data.get("truncated") or not isinstance(data.get("tree"), list):
                    return
                paths = [str(item.get("path", "")).lower() for item in data["tree"]
                         if isinstance(item, dict) and item.get("type") == "blob"]
                project.structure = {
                    "readme": any(p.split("/")[-1].startswith("readme") for p in paths),
                    "tests": any("/test" in "/" + p or ".test." in p or ".spec." in p for p in paths),
                    "automation": any(p.startswith(".github/workflows/") for p in paths),
                }
            except (httpx.RequestError, ValueError, AttributeError):
                pass
        await asyncio.gather(*(languages(project) for project in projects[:5]),
                             *(structure(project) for project in projects[:3]))
    result = PublicProjectsResponse(username=username, projects=projects)
    if transport is None:
        if len(_public_cache) >= _CACHE_SIZE:
            _public_cache.pop(next(iter(_public_cache)))
        _public_cache[cache_key] = (time.monotonic(), result.model_copy(deep=True))
    return result
