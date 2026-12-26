"""Browser smoke test for the local opportunity-to-readiness journey.

Run the frontend and backend first. Opportunity results are synthetic. The
readiness request goes to the running backend.
"""

import argparse

from playwright.sync_api import expect, sync_playwright


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="http://127.0.0.1:3000")
    parser.add_argument("--channel", default="chrome", help="Installed Playwright browser channel")
    args = parser.parse_args()
    base_url = args.base_url.rstrip("/")

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel, headless=True)
        page = browser.new_page()
        page.route(
            "**/api/v1/opportunities/search",
            lambda route: route.fulfill(json={
                "jobs": [{
                    "opportunity_id": "sample",
                    "provider": "greenhouse",
                    "board_token": "sample",
                    "title": "Backend Developer",
                    "location": "Remote",
                    "departments": [],
                    "source_updated_at": None,
                    "source_url": "https://example.com/job",
                    "description_excerpt": "Python and SQL",
                    "compensation_summary": None,
                }],
                "sources": [{
                    "provider": "greenhouse",
                    "board_token": "sample",
                    "status": "success",
                    "result_count": 1,
                    "error_code": None,
                }],
                "checked_at": "2026-12-01T00:00:00Z",
            }),
        )
        page.goto(f"{base_url}/opportunities", wait_until="networkidle")
        page.get_by_label("Greenhouse board tokens").fill("sample")
        page.get_by_role("button", name="Search boards").click()
        expect(page.get_by_role("heading", name="Backend Developer")).to_be_visible()
        page.get_by_role("link", name="Review this role").click()
        expect(page.get_by_label("Target role")).to_have_value("Backend Developer")
        page.get_by_label("Required skills, one per line").fill("Python\nSQL")
        page.get_by_label("Skill 1", exact=True).fill("Python")
        page.get_by_label("Evidence or project 1").fill("Built an API")
        page.get_by_role("button", name="Review readiness").click()
        expect(page.get_by_text("1 of 2 named skills have evidence.")).to_be_visible()
        expect(page.get_by_text("Find or build evidence for SQL.")).to_be_visible()
        expect(page.get_by_role("link", name="Learning roadmaps")).to_be_visible()
        page.get_by_role("link", name="Study Databases and SQL").click()
        expect(page.get_by_role("heading", name="Databases and SQL")).to_be_visible()
        expect(page.locator("#topic-sql-basics")).to_be_focused()
        browser.close()
    print("Opportunity to readiness browser smoke passed.")


if __name__ == "__main__":
    main()
