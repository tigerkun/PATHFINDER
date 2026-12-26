"""Public job opportunity discovery endpoints."""

from __future__ import annotations

import asyncio
from datetime import datetime, timezone

import httpx
from fastapi import APIRouter, Request

from app.core.errors import api_error
from app.core.security import check_rate_limit, get_client_ip
from app.schemas.opportunities import (
    OpportunitySearchRequest,
    OpportunitySearchResponse,
    OpportunitySourceStatus,
)
from app.services.job_sources.ashby import fetch_ashby_board
from app.services.job_sources.greenhouse import fetch_greenhouse_board
from app.services.job_sources.lever import fetch_lever_board
from app.services.job_sources.market import MarketSourceError, search_adzuna, search_jooble
from app.services.opportunity_deduplication import deduplicate_listings
from app.config import settings

router = APIRouter(prefix="/opportunities", tags=["Opportunities"])


@router.post("/search", response_model=OpportunitySearchResponse)
async def search_public_opportunities(
    payload: OpportunitySearchRequest,
    request: Request,
) -> OpportunitySearchResponse:
    """Search explicitly supplied public employer boards with bounded fan-out."""
    allowed, _remaining, retry_after = check_rate_limit(get_client_ip(request))
    if not allowed:
        return api_error(
            request,
            429,
            "RATE_LIMIT_EXCEEDED",
            "Too many job-source searches. Please wait and try again.",
            {"retry_after_seconds": retry_after},
            {"Retry-After": str(retry_after)},
        )

    query = (payload.query or "").strip().casefold()
    location_query = (payload.location or "").strip().casefold()
    timeout = httpx.Timeout(8.0, connect=4.0)
    limits = httpx.Limits(max_connections=10, max_keepalive_connections=5)

    async with httpx.AsyncClient(timeout=timeout, limits=limits, follow_redirects=False) as client:
        board_sources = [
            ("greenhouse", token, fetch_greenhouse_board(client, token, payload.per_board_limit))
            for token in payload.board_tokens
        ]
        board_sources.extend(
            ("lever", site, fetch_lever_board(client, site, payload.per_board_limit))
            for site in payload.lever_sites
        )
        board_sources.extend(
            ("ashby", board, fetch_ashby_board(client, board, payload.per_board_limit))
            for board in payload.ashby_boards
        )
        results = await asyncio.gather(
            *(call for _provider, _board, call in board_sources),
            return_exceptions=True,
        )
        market_results = []
        market_statuses = []
        providers = (
            ["adzuna", "jooble"] if payload.market_provider == "auto"
            else [payload.market_provider] if payload.market_provider else []
        )
        for provider in providers:
            country = settings.adzuna_country if provider == "adzuna" else settings.jooble_country
            if payload.market_provider == "auto" and provider == "jooble" and country != settings.adzuna_country:
                market_statuses.append(OpportunitySourceStatus(
                    provider=provider, board_token=country, status="error", error_code="country_mismatch",
                ))
                continue
            try:
                if provider == "adzuna":
                    found = await search_adzuna(
                        client, settings.adzuna_app_id, settings.adzuna_app_key, country,
                        (payload.query or "").strip(), (payload.location or "").strip(),
                    )
                else:
                    found = await search_jooble(
                        client, settings.jooble_api_key, country,
                        (payload.query or "").strip(), (payload.location or "").strip(),
                    )
            except MarketSourceError as exc:
                market_statuses.append(OpportunitySourceStatus(
                    provider=provider, board_token=country, status="error", error_code=exc.code,
                ))
                continue
            market_results.extend(found)
            market_statuses.append(OpportunitySourceStatus(
                provider=provider, board_token=country, status="success", result_count=len(found),
            ))
            if found:
                break

    all_jobs = []
    source_statuses: list[OpportunitySourceStatus] = []
    for (provider, token, _call), result in zip(board_sources, results, strict=True):
        if isinstance(result, Exception):
            source_statuses.append(
                OpportunitySourceStatus(
                    provider=provider,
                    board_token=token,
                    status="error",
                    error_code=getattr(result, "code", "source_unavailable"),
                )
            )
            continue

        filtered = [
            job
            for job in result
            if (not query or query in f"{job.title} {job.location or ''} {' '.join(job.departments)} {job.description_excerpt}".casefold())
            and (not location_query or location_query in (job.location or "").casefold())
        ]
        all_jobs.extend(filtered)
        source_statuses.append(
            OpportunitySourceStatus(
                provider=provider,
                board_token=token,
                status="success",
                result_count=len(filtered),
            )
        )

    all_jobs.extend(market_results)
    source_statuses.extend(market_statuses)
    all_jobs, duplicates_removed = deduplicate_listings(all_jobs)
    all_jobs.sort(key=lambda job: (job.provider, job.board_token.casefold(), job.title.casefold()))
    return OpportunitySearchResponse(
        jobs=all_jobs,
        sources=source_statuses,
        checked_at=datetime.now(timezone.utc).isoformat(),
        duplicates_removed=duplicates_removed,
    )
