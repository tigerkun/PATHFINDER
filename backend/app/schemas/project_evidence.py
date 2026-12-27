from datetime import datetime

from pydantic import BaseModel, Field


class PublicProject(BaseModel):
    name: str
    url: str
    description: str | None = None
    language: str | None = None
    pushed_at: datetime | None = None
    languages: dict[str, int] = Field(default_factory=dict)
    stars: int = 0
    size_kb: int = 0
    structure: dict[str, bool] | None = None


class PublicProjectsResponse(BaseModel):
    username: str
    projects: list[PublicProject]
