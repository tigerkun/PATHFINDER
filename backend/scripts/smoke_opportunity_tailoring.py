"""Check the local opportunity handoff with synthetic API responses."""

import argparse
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="http://127.0.0.1:3000")
    parser.add_argument("--channel", default="chrome")
    args = parser.parse_args()
    base = args.base_url.rstrip("/")
    if urlparse(base).hostname not in {"127.0.0.1", "localhost"}:
        parser.error("Use a local frontend address.")

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel, headless=True)
        page = browser.new_page()
        description = "Build Python APIs and write tests with the engineering team."

        def respond(route):
            path = urlparse(route.request.url).path
            if path.endswith("/opportunities/search"):
                route.fulfill(json={
                    "jobs": [{
                        "opportunity_id": "greenhouse:sample:42", "provider": "greenhouse",
                        "board_token": "sample", "title": "Backend Intern", "location": "Remote",
                        "departments": [], "source_updated_at": None,
                        "source_url": "https://boards.greenhouse.io/sample/jobs/42",
                        "description_excerpt": description, "compensation_summary": None,
                    }],
                    "sources": [{"provider": "greenhouse", "board_token": "sample",
                                 "status": "success", "result_count": 1, "error_code": None}],
                    "checked_at": "2026-12-26T12:00:00Z", "duplicates_removed": 0,
                })
            elif path.endswith("/resumes/list"):
                route.fulfill(json={"data": [{
                    "resume_id": "synthetic-master", "title": "Synthetic master",
                    "is_master": True, "processing_status": "ready",
                }]})
            else:
                route.fulfill(status=503, json={"detail": "Synthetic smoke response"})

        page.route("**/api/**", respond)
        page.goto(f"{base}/opportunities")
        page.get_by_label("Greenhouse board tokens").fill("sample")
        page.get_by_role("button", name="Search boards").click()
        page.get_by_role("button", name="Prepare to tailor").click()
        expect(page.get_by_label("Reviewed job description")).to_have_value(description)
        page.get_by_role("button", name="Continue to tailoring").click()
        expect(page.get_by_label("Paste job description")).to_have_value(description)
        assert description not in page.url
        browser.close()
    print("Synthetic opportunity tailoring handoff smoke passed.")


if __name__ == "__main__":
    main()
