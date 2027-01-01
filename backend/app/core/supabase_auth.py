"""Server-side Supabase Auth JWT verification for FastAPI endpoints.

Supports both asymmetric JWKS tokens (RS256/ES256 via {SUPABASE_URL}/auth/v1/.well-known/jwks.json)
and legacy HS256 tokens signed with SUPABASE_JWT_SECRET.
"""

from __future__ import annotations

import logging
import os
from functools import lru_cache
from typing import Any

import jwt
from fastapi import HTTPException, Request, status
from jwt import InvalidTokenError, PyJWKClient
from pydantic import BaseModel

logger = logging.getLogger(__name__)


class AuthenticatedUser(BaseModel):
    """Normalized authenticated user derived from a verified Supabase JWT."""

    id: str
    email: str | None = None
    role: str = "authenticated"
    provider: str | None = None
    user_metadata: dict[str, Any] = {}


def _supabase_url() -> str:
    return os.getenv("SUPABASE_URL", "").strip().rstrip("/")


def _supabase_jwt_secret() -> str:
    return os.getenv("SUPABASE_JWT_SECRET", "").strip()


def _extract_bearer_token(request: Request) -> str | None:
    auth_header = request.headers.get("authorization", "").strip()
    if not auth_header.lower().startswith("bearer "):
        return None
    token = auth_header[7:].strip()
    return token or None


@lru_cache(maxsize=4)
def _get_jwks_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url, cache_keys=True)


def verify_supabase_token(token: str) -> AuthenticatedUser:
    """Verify a Supabase Auth JWT and return the normalized user payload.

    Raises HTTPException(401) when invalid or expired, or HTTPException(503)
    when Supabase Auth verification is not configured on the server.
    """
    supabase_url = _supabase_url()
    jwt_secret = _supabase_jwt_secret()

    if not supabase_url and not jwt_secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase Auth is not configured on this server.",
        )

    try:
        header = jwt.get_unverified_header(token)
    except InvalidTokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Malformed authentication token.",
        ) from exc

    alg = str(header.get("alg", "")).upper()
    options = {"require": ["exp", "sub"]}
    decode_kwargs: dict[str, Any] = {
        "options": options,
        "audience": "authenticated",
    }
    if supabase_url:
        decode_kwargs["issuer"] = f"{supabase_url}/auth/v1"

    try:
        if alg == "HS256":
            if not jwt_secret:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="HS256 token rejected: SUPABASE_JWT_SECRET is not configured.",
                )
            payload = jwt.decode(
                token,
                jwt_secret,
                algorithms=["HS256"],
                **decode_kwargs,
            )
        elif alg in {"RS256", "ES256"}:
            if not supabase_url:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Asymmetric token rejected: SUPABASE_URL is not configured.",
                )
            jwks_url = f"{supabase_url}/auth/v1/.well-known/jwks.json"
            signing_key = _get_jwks_client(jwks_url).get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=[alg],
                **decode_kwargs,
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Unsupported token signing algorithm: {alg or 'none'}.",
            )
    except HTTPException:
        raise
    except (InvalidTokenError, ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        ) from exc
    except Exception as exc:
        logger.exception("Supabase JWKS verification failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication verification is temporarily unavailable.",
        ) from exc

    sub = str(payload.get("sub") or "").strip()
    if not sub:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token missing subject claim.",
        )

    app_metadata = payload.get("app_metadata")
    provider = app_metadata.get("provider") if isinstance(app_metadata, dict) else None
    user_metadata = payload.get("user_metadata")
    if not isinstance(user_metadata, dict):
        user_metadata = {}

    return AuthenticatedUser(
        id=sub,
        email=payload.get("email"),
        role=str(payload.get("role") or "authenticated"),
        provider=str(provider) if provider else None,
        user_metadata=user_metadata,
    )


async def get_current_user(request: Request) -> AuthenticatedUser:
    """FastAPI dependency requiring a valid Supabase Auth Bearer token."""
    token = _extract_bearer_token(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user = verify_supabase_token(token)
    request.state.user = user
    request.state.auth_subject = user.id
    return user


async def get_optional_user(request: Request) -> AuthenticatedUser | None:
    """FastAPI dependency returning the authenticated user if present and valid."""
    token = _extract_bearer_token(request)
    if not token:
        return None
    try:
        user = verify_supabase_token(token)
    except HTTPException:
        return None
    request.state.user = user
    request.state.auth_subject = user.id
    return user
