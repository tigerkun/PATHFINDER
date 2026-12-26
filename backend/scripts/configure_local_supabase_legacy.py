"""Finish local Supabase REST configuration after checking the existing tables."""

import logging
from getpass import getpass
from pathlib import Path

import httpx
from dotenv import dotenv_values, set_key

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"


def main() -> None:
    values = dotenv_values(ENV_PATH)
    url = values.get("SUPABASE_URL")
    if not url or not values.get("DATABASE_URL"):
        raise SystemExit("Configure the local PostgreSQL connection first.")
    key = getpass("Supabase server secret key: ").strip()
    if not key:
        raise SystemExit("No changes made.")
    headers = {"apikey": key}
    if not key.startswith("sb_secret_"):
        headers["Authorization"] = f"Bearer {key}"
    logging.disable(logging.CRITICAL)
    try:
        with httpx.Client(timeout=15) as client:
            for table, column in (("jobs", "job_id"), ("predictions", "prediction_id")):
                response = client.get(
                    f"{url.rstrip('/')}/rest/v1/{table}",
                    headers=headers, params={"select": column, "limit": "0"},
                )
                if not response.is_success:
                    print(f"{table} check failed with HTTP {response.status_code}. No changes made.")
                    return
    except httpx.HTTPError as exc:
        print("Connection check failed:", type(exc).__name__)
        return
    set_key(str(ENV_PATH), "SUPABASE_SERVICE_KEY", key)
    set_key(str(ENV_PATH), "DATA_BACKEND", "supabase")
    print("Local Supabase configuration saved. Restart Pathfinder to load it.")


if __name__ == "__main__":
    main()
