"""Isolate backend tests from local .env production settings."""

import os
import tempfile

# Set safe deterministic defaults before any test imports app.config / app.main.
_TEST_TMPDIR = tempfile.mkdtemp(prefix="pathfinder-pytest-")
os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault("DATA_BACKEND", "sqlite")
os.environ.setdefault("JOB_DB_PATH", os.path.join(_TEST_TMPDIR, "test_jobs.db"))
os.environ.setdefault("RATE_LIMIT_BACKEND", "memory")
os.environ.setdefault("ENABLE_HTTPS_REDIRECT", "false")
os.environ.setdefault("ENABLE_DANGEROUS_ADMIN_RESET", "false")
os.environ.setdefault("ENABLE_LOCAL_AI_PROVIDERS", "false")
os.environ.setdefault("ENABLE_LEGACY_JINJA_UI", "false")
os.environ["API_AUTH_KEY"] = os.environ.get("PATHFINDER_TEST_API_KEY", "test-key-123456789")
os.environ["JWT_SECRET_KEY"] = os.environ.get(
    "PATHFINDER_TEST_JWT_SECRET", "jwt-secret-for-tests"
)
os.environ["AUTH_MODE"] = "hybrid"
os.environ["DATA_BACKEND"] = "sqlite"
os.environ["RATE_LIMIT_BACKEND"] = "memory"
