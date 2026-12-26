from datetime import datetime

from pydantic import BaseModel


class PublicProject(BaseModel):
    name: str
    url: str
    description: str | None = None
    language: str | None = None
    pushed_at: datetime | None = None


class PublicProjectsResponse(BaseModel):
    username: str
    projects: list[PublicProject]
