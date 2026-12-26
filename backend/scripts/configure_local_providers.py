"""Interactively configure local provider values without echoing them."""

from getpass import getpass
from pathlib import Path

from dotenv import set_key

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
FIELDS = (
    ("ADZUNA_APP_ID", "Adzuna application ID"),
    ("ADZUNA_APP_KEY", "Adzuna application key"),
    ("JOOBLE_API_KEY", "Jooble API key"),
    ("FIRECRAWL_API_KEY", "Firecrawl API key"),
    ("GEMINI_API_KEY", "Gemini API key"),
    ("OPENAI_API_KEY", "OpenAI API key"),
    ("XAI_API_KEY", "xAI Grok API key"),
)


def main() -> None:
    if not ENV_PATH.exists():
        raise SystemExit("backend/.env is missing. Create it from .env.example first.")
    print("Enter local provider values. Press Enter to keep an existing value.")
    for variable, label in FIELDS:
        value = getpass(f"{label}: ").strip()
        if value:
            set_key(str(ENV_PATH), variable, value)
    country = input("Jooble country code [in] (in/us/gb/de/ua): ").strip().lower() or "in"
    if country not in {"in", "us", "gb", "de", "ua"}:
        print("Country was not changed. Set JOOBLE_COUNTRY in backend/.env.")
    else:
        set_key(str(ENV_PATH), "JOOBLE_COUNTRY", country)
    print("Local provider configuration saved. Restart the Pathfinder backend to load it.")


if __name__ == "__main__":
    main()
