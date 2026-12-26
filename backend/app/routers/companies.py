"""Bounded, cited company research search."""

from __future__ import annotations

from datetime import datetime, timezone

import httpx
from fastapi import APIRouter, Request

from app.config import settings
from app.core.errors import api_error
from app.core.security import check_rate_limit, get_client_ip
from app.schemas.company_research import CompanyResearchRequest, CompanyResearchResponse
from app.services.company_evidence_groups import group_company_evidence
from app.services.company_research import CompanyResearchError, search_company_web

router = APIRouter(prefix="/companies", tags=["Company Research"])


@router.post("/research", response_model=CompanyResearchResponse)
async def research_company(
    payload: CompanyResearchRequest,
    request: Request,
) -> CompanyResearchResponse:
    """Search the public web once and return source-linked evidence snippets."""
    allowed, _remaining, retry_after = check_rate_limit(get_client_ip(request))
    if not allowed:
        return api_error(
            request,
            429,
            "RATE_LIMIT_EXCEEDED",
            "Too many company research searches. Please wait and try again.",
            {"retry_after_seconds": retry_after},
            {"Retry-After": str(retry_after)},
        )
    if not settings.firecrawl_api_key:
        return api_error(
            request,
            503,
            "RESEARCH_PROVIDER_NOT_CONFIGURED",
            "Company web research is not configured on this server yet.",
        )

    query_parts = [f'"{payload.company}" company']
    if payload.role_or_topic:
        query_parts.append(payload.role_or_topic)
    else:
        query_parts.append("careers jobs salary employee reviews workplace")
    if payload.location:
        query_parts.append(payload.location)
    query = " ".join(query_parts)

    try:
        async with httpx.AsyncClient(
            timeout=httpx.Timeout(12.0, connect=5.0),
            limits=httpx.Limits(max_connections=2, max_keepalive_connections=1),
            follow_redirects=False,
        ) as client:
            results = await search_company_web(client, settings.firecrawl_api_key, query)
    except CompanyResearchError as exc:
        status_code = 502 if exc.code in {"provider_timeout", "provider_unavailable"} else 503
        return api_error(
            request,
            status_code,
            "COMPANY_RESEARCH_SOURCE_ERROR",
            "The web search provider could not complete this research request.",
            {"source_error": exc.code},
        )

    return CompanyResearchResponse(
        company=payload.company,
        query=query,
        results=results,
        groups=group_company_evidence(results),
        checked_at=datetime.now(timezone.utc).isoformat(),
        limitations=[
            "Search results are discovery evidence, not a complete list of company openings.",
            "Salary and workplace claims need review against their linked source and date.",
            "Community posts can be biased or unrepresentative; no company rating is inferred from this search.",
        ],
    )
