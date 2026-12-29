"""Supabase Auth identity and capability endpoints."""

import os

from fastapi import APIRouter, Depends

from app.core.supabase_auth import AuthenticatedUser, get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.get("/config")
async def auth_config() -> dict[str, bool]:
    """Report public auth capability flags without exposing credentials."""
    supabase_url = bool(os.getenv("SUPABASE_URL", "").strip())
    jwt_secret = bool(os.getenv("SUPABASE_JWT_SECRET", "").strip())
    configured = supabase_url or jwt_secret
    return {
        "supabase_configured": configured,
        "google_oauth_enabled": supabase_url,
    }


@router.get("/me")
async def auth_me(user: AuthenticatedUser = Depends(get_current_user)) -> dict:
    """Return the authenticated Supabase user derived from the verified Bearer JWT."""
    return {
        "authenticated": True,
        "user": user.model_dump(),
    }
