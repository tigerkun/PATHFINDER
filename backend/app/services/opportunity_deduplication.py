"""Remove exact listing duplicates while retaining the first source attribution."""

from urllib.parse import urlsplit, urlunsplit

from app.schemas.opportunities import OpportunityListing


def deduplicate_listings(
    listings: list[OpportunityListing],
) -> tuple[list[OpportunityListing], int]:
    seen_ids: set[str] = set()
    seen_urls: set[str] = set()
    unique: list[OpportunityListing] = []
    for listing in listings:
        parsed = urlsplit(listing.source_url)
        # Keep query strings because some boards identify jobs through them.
        url = urlunsplit((
            parsed.scheme.lower(), parsed.netloc.lower(), parsed.path.rstrip("/"),
            parsed.query, "",
        ))
        if listing.opportunity_id in seen_ids or url in seen_urls:
            continue
        seen_ids.add(listing.opportunity_id)
        seen_urls.add(url)
        unique.append(listing)
    return unique, len(listings) - len(unique)
