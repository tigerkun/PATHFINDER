"""Configure Pathfinder-dev locally after a read-only database connection check."""

from getpass import getpass
from pathlib import Path
from urllib.parse import quote

from dotenv import set_key
from sqlalchemy import create_engine, inspect, text

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
PROJECT_REF = "vynxwefweikmwxvprose"
POOLER_HOST = "aws-1-ap-south-1.pooler.supabase.com"


def main() -> None:
    if not ENV_PATH.exists():
        raise SystemExit("backend/.env is missing.")
    print("Pathfinder-dev local connection setup. Values are not displayed.")
    password = getpass("Supabase database password: ")
    if not password:
        raise SystemExit("No changes made.")
    uri = (
        f"postgresql+psycopg://postgres.{PROJECT_REF}:{quote(password, safe='')}"
        f"@{POOLER_HOST}:5432/postgres?sslmode=require"
    )
    engine = create_engine(uri, connect_args={"connect_timeout": 10})
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
            inspector = inspect(connection)
            tables = set(inspector.get_table_names(schema="public"))
            expected = {
                "jobs": {"job_id", "status", "created_at", "updated_at", "request", "result", "error", "attempts"},
                "predictions": {"prediction_id", "username", "created_at", "request", "result", "metrics", "meta"},
            }
            legacy_ready = all(
                table in tables and required.issubset(
                    {column["name"] for column in inspector.get_columns(table, schema="public")}
                )
                for table, required in expected.items()
            )
    except Exception as exc:
        print("Connection check failed:", type(exc).__name__)
        return
    finally:
        engine.dispose()
    print("PostgreSQL connection verified. No remote data was changed.")
    key = getpass("Supabase server secret key (Enter to skip): ").strip()
    values = {
        "DATABASE_URL": uri,
        "DATABASE_SCHEMA": "pathfinder_app",
        "SUPABASE_URL": f"https://{PROJECT_REF}.supabase.co",
        "SUPABASE_JOBS_TABLE": "jobs",
        "SUPABASE_PREDICTIONS_TABLE": "predictions",
        "DATA_BACKEND": "supabase" if key and legacy_ready else "sqlite",
    }
    if key:
        values["SUPABASE_SERVICE_KEY"] = key
    for name, value in values.items():
        set_key(str(ENV_PATH), name, value)
    print("Local configuration saved.")
    if not legacy_ready:
        print("Legacy public tables are missing or differ. They were not created.")
    print("Restart only after reviewing the database initialization plan.")


if __name__ == "__main__":
    main()
