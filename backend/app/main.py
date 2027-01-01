import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.host_guard import HostGuardMiddleware

from app.config import settings
from app.config import (
    API_VERSION,
    TIERS,
    TARGETS,
    STATUSES,
    DEFAULTS,
    API_AUTH_KEY,
    API_AUTH_MIN_LENGTH,
    AUTH_MODE,
    APP_ENV,
    JWT_SECRET_KEY,
    JWT_ALGORITHM,
    JWT_ISSUER,
    JWT_AUDIENCE,
    CORS_ORIGINS,
    TRUST_PROXY_HEADERS,
    ENABLE_HTTPS_REDIRECT,
    ENABLE_SECURITY_HEADERS,
    ALLOWED_HOSTS,
    CONTENT_SECURITY_POLICY,
    RATE_LIMIT_WINDOW_SECONDS,
    RATE_LIMIT_MAX_REQUESTS,
    RATE_LIMIT_BACKEND,
    RATE_LIMIT_REDIS_URL,
    JOB_TTL_SECONDS,
    JOB_DB_PATH,
    DATA_BACKEND,
    SUPABASE_URL,
    SUPABASE_SERVICE_KEY,
    SUPABASE_JOBS_TABLE,
    SUPABASE_PREDICTIONS_TABLE,
    QUEUE_BACKEND,
    STATIC_DIR,
    TEMPLATES_DIR,
)
from app.core.middleware import observability_middleware
from app.routers.readiness import router as readiness_router
from app.routers.project_evidence import router as project_evidence_router
from app.routers.auth import router as auth_router
from app.routers import (
    analytics,
    meta,
    ops,
    prediction,
    web,
    resumes_router,
    jobs_router,
    opportunities_router,
    config_router,
    health_router,
    integrations_router,
    enrichment_router,
    applications_router,
    resume_wizard_router,
    ats_router,
    chatgpt_router,
    chatgpt_callback_router,
    companies_router,
    writing_router,
)

if not API_AUTH_KEY:
    raise RuntimeError("API_AUTH_KEY must be set before starting the API.")
if len(API_AUTH_KEY) < API_AUTH_MIN_LENGTH:
    raise RuntimeError(
        f"API_AUTH_KEY must be at least {API_AUTH_MIN_LENGTH} characters long for secure deployments."
    )
if ENABLE_SECURITY_HEADERS and not CONTENT_SECURITY_POLICY.strip():
    raise RuntimeError("CONTENT_SECURITY_POLICY cannot be empty when ENABLE_SECURITY_HEADERS=true.")
if AUTH_MODE not in {"api_key", "jwt", "hybrid"}:
    raise RuntimeError("AUTH_MODE must be one of: api_key, jwt, hybrid.")
if AUTH_MODE in {"jwt", "hybrid"} and not JWT_SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY must be set when AUTH_MODE is jwt or hybrid.")
if RATE_LIMIT_BACKEND not in {"memory", "redis"}:
    raise RuntimeError("RATE_LIMIT_BACKEND must be either memory or redis.")
if RATE_LIMIT_BACKEND == "redis" and not RATE_LIMIT_REDIS_URL:
    raise RuntimeError("RATE_LIMIT_REDIS_URL must be set when RATE_LIMIT_BACKEND=redis.")
if APP_ENV in {"production", "prod"} and RATE_LIMIT_BACKEND != "redis":
    raise RuntimeError("RATE_LIMIT_BACKEND must be redis in production.")
if DATA_BACKEND not in {"sqlite", "supabase"}:
    raise RuntimeError("DATA_BACKEND must be either sqlite or supabase.")
if DATA_BACKEND == "supabase" and (not SUPABASE_URL or not SUPABASE_SERVICE_KEY):
    raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_KEY must be set when DATA_BACKEND=supabase.")
if QUEUE_BACKEND not in {"inprocess"}:
    raise RuntimeError("QUEUE_BACKEND currently supports: inprocess")

app = FastAPI(
    title="Pathfinder API",
    description="Backend APIs for evidence-based career readiness, job discovery, and truthful resume tailoring.",
    version=API_VERSION,
)

# Merge explicit CORS_ORIGINS env var with settings.effective_cors_origins
_merged_cors_origins = list(
    dict.fromkeys([*settings.effective_cors_origins, *CORS_ORIGINS])
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_merged_cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS", "PUT", "PATCH"],
    allow_headers=["Content-Type", "Authorization", "X-API-Key"],
)

_vercel_hosts = [
    h.strip()
    for var in ("VERCEL_URL", "VERCEL_BRANCH_URL", "VERCEL_PROJECT_PRODUCTION_URL")
    if (h := os.getenv(var, "").strip())
]
_merged_allowed_hosts = list(
    dict.fromkeys([*settings.effective_allowed_hosts, *ALLOWED_HOSTS, *_vercel_hosts])
)
app.add_middleware(HostGuardMiddleware, allowed_hosts=_merged_allowed_hosts)
if ENABLE_HTTPS_REDIRECT:
    app.add_middleware(HTTPSRedirectMiddleware)

if settings.enable_legacy_jinja_ui:
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
    app.state.templates = Jinja2Templates(directory=str(TEMPLATES_DIR))
app.middleware("http")(observability_middleware)


@app.get("/health", tags=["Health"], summary="Root liveness check")
async def root_health():
    return {"status": "healthy"}


if not settings.enable_legacy_jinja_ui:
    @app.get("/", tags=["Health"], summary="API service metadata")
    async def root_info():
        return {"service": "pathfinder-api", "status": "ok", "version": API_VERSION}


# Pathfinder core routers
if settings.enable_legacy_jinja_ui:
    app.include_router(web.router)
app.include_router(prediction.router)
app.include_router(meta.router)
app.include_router(analytics.router)
app.include_router(ops.router)

# Integrated /api/v1 routers
app.include_router(auth_router, prefix="/api/v1")
app.include_router(resumes_router, prefix="/api/v1")
app.include_router(jobs_router, prefix="/api/v1")
app.include_router(opportunities_router, prefix="/api/v1")
app.include_router(readiness_router, prefix="/api/v1")
app.include_router(project_evidence_router, prefix="/api/v1")
app.include_router(companies_router, prefix="/api/v1")
app.include_router(config_router, prefix="/api/v1")
app.include_router(health_router, prefix="/api/v1")
app.include_router(integrations_router, prefix="/api/v1")
app.include_router(enrichment_router, prefix="/api/v1")
app.include_router(applications_router, prefix="/api/v1")
app.include_router(resume_wizard_router, prefix="/api/v1")
app.include_router(ats_router, prefix="/api/v1")
if settings.enable_local_ai_providers:
    app.include_router(chatgpt_router, prefix="/api/v1")
    app.include_router(chatgpt_callback_router)
app.include_router(writing_router, prefix="/api/v1")
