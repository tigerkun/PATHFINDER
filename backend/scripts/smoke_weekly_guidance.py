"""Check weekly guidance in a local browser using a synthetic readiness review."""

import argparse

from playwright.sync_api import expect, sync_playwright


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="http://127.0.0.1:3000")
    parser.add_argument("--channel", default="chrome")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel, headless=True)
        page = browser.new_page()
        page.route(
            "**/api/v1/readiness/review",
            lambda route: route.fulfill(json={
                "role": "Developer", "rubric_version": "explicit-skill-coverage-v1",
                "matched": [], "missing": ["SQL"], "matched_count": 0, "requirement_count": 1,
            }),
        )
        page.goto(f"{args.base_url.rstrip('/')}/readiness", wait_until="networkidle")
        page.get_by_label("Target role").fill("Developer")
        page.get_by_label("Required skills, one per line").fill("SQL")
        page.get_by_role("button", name="Review readiness").click()
        page.get_by_role("link", name="Create weekly plan").click()
        expect(page.get_by_role("heading", name="Study SQL")).to_be_visible()
        page.get_by_role("switch", name="Mark complete: Study SQL").click()
        page.reload(wait_until="networkidle")
        expect(page.get_by_role("switch", name="Mark incomplete: Study SQL")).to_have_attribute("aria-checked", "true")
        page.get_by_role("button", name="Open action: Study SQL").click()
        expect(page.get_by_role("heading", name="Databases and SQL")).to_be_visible()
        browser.close()
    print("Weekly guidance browser smoke passed (synthetic review).")


if __name__ == "__main__":
    main()
