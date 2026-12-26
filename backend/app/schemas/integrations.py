"""Safe readiness view for external service configuration."""

from typing import Literal

from pydantic import BaseModel, Field


class IntegrationStatus(BaseModel):
    id: str
    name: str
    state: Literal["configured", "needs_setup", "planned"]
    summary: str
    required_env: list[str] = Field(default_factory=list)


class IntegrationStatusResponse(BaseModel):
    integrations: list[IntegrationStatus]

