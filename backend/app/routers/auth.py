"""GitHub OAuth browser sign-in for Pathfinder's protected API."""
from __future__ import annotations

import os
import secrets
import time
from urllib.parse import urlparse

import httpx
import jwt
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse

from app.config import JWT_ALGORITHM, JWT_AUDIENCE, JWT_ISSUER, JWT_SECRET_KEY

router = APIRouter(prefix="/auth", tags=["authentication"])

CLIENT_ID = os.getenv("GITHUB_OAUTH_CLIENT_ID", "").strip()
CLIENT_SECRET = os.getenv("GITHUB_OAUTH_CLIENT_SECRET", "").strip()
REDIRECT_URI = os.getenv("GITHUB_OAUTH_REDIRECT_URI", "").strip()
SESSION_COOKIE = "pathfinder_session"
STATE_COOKIE = "pathfinder_oauth_state"
SESSION_TTL_SECONDS = 60 * 60 * 12
STATE_TTL_SECONDS = 10 * 60


def _safe_next(value: str | None) -> str:
    """Allow only same-origin absolute paths; never accept external redirects."""
    if not value or not value.startswith("/") or value.startswith("//") or "\\" in value:
        return "/"
    parsed = urlparse(value)
    if parsed.scheme or parsed.netloc:
        return "/"
    return value


def _cookie_secure(request: Request) -> bool:
    return (
        request.url.scheme == "https"
        or os.getenv("VERCEL") == "1"
        or os.getenv("APP_ENV", "").lower() in {"production", "prod"}
    )


@router.get("/github")
async def github_login(request: Request, next: str = "/"):
    if not CLIENT_ID or not CLIENT_SECRET or not JWT_SECRET_KEY:
        raise HTTPException(status_code=503, detail="GitHub sign-in is not configured.")
    state = secrets.token_urlsafe(32)
    callback = REDIRECT_URI or str(request.url_for("github_callback"))
    response = RedirectResponse(
        "https://github.com/login/oauth/authorize?"
        + httpx.QueryParams({
            "client_id": CLIENT_ID,
            "redirect_uri": callback,
            "scope": "read:user",
            "state": state,
        }).__str__(),
        status_code=302,
    )
    response.set_cookie(
        STATE_COOKIE, state, max_age=STATE_TTL_SECONDS, httponly=True,
        secure=_cookie_secure(request), samesite="lax", path="/auth",
    )
    # Store the validated return path in a separate short-lived cookie.
    response.set_cookie(
        "pathfinder_oauth_next", _safe_next(next), max_age=STATE_TTL_SECONDS,
        httponly=True, secure=_cookie_secure(request), samesite="lax", path="/auth",
    )
    return response


@router.get("/github/callback", name="github_callback")
async def github_callback(request: Request, code: str = "", state: str = "", error: str = ""):
    expected_state = request.cookies.get(STATE_COOKIE, "")
    response_cookies = (STATE_COOKIE, "pathfinder_oauth_next")
    if error:
        response = RedirectResponse("/?auth_error=github_denied", status_code=303)
    elif not code or not state or not expected_state or not secrets.compare_digest(state, expected_state):
        raise HTTPException(status_code=400, detail="Invalid or expired OAuth state.")
    else:
        callback = REDIRECT_URI or str(request.url_for("github_callback"))
        async with httpx.AsyncClient(timeout=15.0) as client:
            token_response = await client.post(
                "https://github.com/login/oauth/access_token",
                headers={"Accept": "application/json"},
                data={
                    "client_id": CLIENT_ID,
                    "client_secret": CLIENT_SECRET,
                    "code": code,
                    "redirect_uri": callback,
                },
            )
            token_response.raise_for_status()
            access_token = token_response.json().get("access_token")
            if not access_token:
                raise HTTPException(status_code=401, detail="GitHub did not issue an access token.")
            user_response = await client.get(
                "https://api.github.com/user",
                headers={
                    "Accept": "application/vnd.github+json",
                    "Authorization": f"Bearer {access_token}",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
            )
            user_response.raise_for_status()
            github_user = user_response.json()

        subject = str(github_user.get("id") or "")
        if not subject:
            raise HTTPException(status_code=401, detail="GitHub did not return a valid user identity.")
        now = int(time.time())
        claims = {
            "sub": subject,
            "github_login": str(github_user.get("login") or ""),
            "iat": now,
            "exp": now + SESSION_TTL_SECONDS,
        }
        if JWT_ISSUER:
            claims["iss"] = JWT_ISSUER
        if JWT_AUDIENCE:
            claims["aud"] = JWT_AUDIENCE
        session = jwt.encode(claims, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
        destination = _safe_next(request.cookies.get("pathfinder_oauth_next"))
        response = RedirectResponse(destination, status_code=303)
        response.set_cookie(
            SESSION_COOKIE, session, max_age=SESSION_TTL_SECONDS, httponly=True,
            secure=_cookie_secure(request), samesite="lax", path="/",
        )

    for cookie_name in response_cookies:
        response.delete_cookie(cookie_name, path="/auth")
    return response


@router.post("/logout")
async def logout():
    response = JSONResponse({"authenticated": False})
    response.delete_cookie(SESSION_COOKIE, path="/")
    return response


@router.get("/me")
async def current_user(request: Request):
    token = request.cookies.get(SESSION_COOKIE, "")
    if not token or not JWT_SECRET_KEY:
        return JSONResponse({"authenticated": False}, status_code=401)
    try:
        options = {"require": ["exp", "sub"]}
        kwargs = {"algorithms": [JWT_ALGORITHM], "options": options}
        if JWT_ISSUER:
            kwargs["issuer"] = JWT_ISSUER
        if JWT_AUDIENCE:
            kwargs["audience"] = JWT_AUDIENCE
        claims = jwt.decode(token, JWT_SECRET_KEY, **kwargs)
    except jwt.InvalidTokenError:
        return JSONResponse({"authenticated": False}, status_code=401)
    return {"authenticated": True, "github_id": claims["sub"], "github_login": claims.get("github_login", "")}
