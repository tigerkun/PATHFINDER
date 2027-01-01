"""Report integration readiness without exposing credentials."""

from fastapi import APIRouter, Request

from app.config import (
    DATA_BACKEND,
    SUPABASE_SERVICE_KEY,
    SUPABASE_URL,
    settings,
)
from app.core.security import require_api_key
from app.schemas.integrations import IntegrationStatus, IntegrationStatusResponse

router = APIRouter(prefix="/integrations", tags=["Integrations"])


@router.get("/status", response_model=IntegrationStatusResponse)
async def integration_status(request: Request) -> IntegrationStatusResponse:
    """Return configured capabilities and setup variables, never key values."""
    unauthorized = require_api_key(request)
    if unauthorized is not None:
        return unauthorized

    supabase_ready = bool(SUPABASE_URL and SUPABASE_SERVICE_KEY)
    return IntegrationStatusResponse(
        integrations=[
            IntegrationStatus(
                id="firecrawl_company_research",
                name="Firecrawl company research",
                state="configured" if settings.firecrawl_api_key else "needs_setup",
                summary=(
                    "Company web search is available."
                    if settings.firecrawl_api_key
                    else "Add the server-side Firecrawl key to enable company web search."
                ),
                required_env=[] if settings.firecrawl_api_key else ["FIRECRAWL_API_KEY"],
            ),
            IntegrationStatus(
                id="supabase_legacy_storage",
                name="Supabase job storage",
                state="configured" if supabase_ready else "needs_setup",
                summary=(
                    "Configured for the legacy jobs and predictions repositories."
                    if supabase_ready and DATA_BACKEND == "supabase"
                    else "Credentials exist, but this backend is not selected."
                    if supabase_ready
                    else (
                        "Supabase is not configured. Current app data uses PostgreSQL via DATABASE_URL."
                        if settings.database_url
                        else "Supabase is not configured. Current app data uses local SQLite."
                    )
                ),
                required_env=(
                    []
                    if supabase_ready
                    else ["SUPABASE_URL", "SUPABASE_SERVICE_KEY"]
                ),
            ),
            IntegrationStatus(
                id="public_ats_boards",
                name="Greenhouse, Lever and Ashby boards",
                state="configured",
                summary="Public listings need employer board names, not API keys.",
            ),
            IntegrationStatus(
                id="linkedin_naukri_internshala",
                name="LinkedIn, Naukri and Internshala",
                state="planned",
                summary=(
                    "No connector is configured. Use official partner access or user-provided links; "
                    "do not assume unrestricted scraping."
                ),
            ),
            IntegrationStatus(
                id="community_sentiment",
                name="Reddit and public review summaries",
                state="planned",
                summary="Needs a compliant source connector and cited-source aggregation.",
            ),
        ]
    )

