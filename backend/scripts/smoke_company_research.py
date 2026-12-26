"""Check the company search UI with a synthetic provider response."""

import argparse

from playwright.sync_api import expect, sync_playwright


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="http://127.0.0.1:3000")
    parser.add_argument("--channel", default="chrome")
    args = parser.parse_args()
    pay = {
        "title": "Engineer salary",
        "url": "https://example.com/pay",
        "snippet": "Example pay mention",
        "source_domain": "example.com",
    }
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel, headless=True)
        page = browser.new_page()
        page.route(
            "**/api/v1/companies/research",
            lambda route: route.fulfill(json={
                "company": "Acme",
                "query": "Acme",
                "results": [pay],
                "groups": {"openings": [], "pay": [pay], "workplace": [], "other": []},
                "provider": "firecrawl",
                "checked_at": "2026-12-01T00:00:00Z",
                "limitations": [],
            }),
        )
        page.goto(f"{args.base_url.rstrip('/')}/companies", wait_until="networkidle")
        page.get_by_label("Company", exact=True).fill("Acme")
        page.get_by_role("button", name="Research company").click()
        expect(page.get_by_role("heading", name="Pay mentions")).to_be_visible()
        expect(page.get_by_role("link", name="Open source")).to_have_attribute(
            "href", "https://example.com/pay"
        )
        expect(page.get_by_text("No evidence in this search group.")).to_have_count(3)
        browser.close()
    print("Company evidence browser smoke passed (synthetic response).")


if __name__ == "__main__":
    main()
