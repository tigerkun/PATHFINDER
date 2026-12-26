from app.schemas.opportunities import OpportunityListing


def listing(identifier: str, url: str) -> OpportunityListing:
    return OpportunityListing(
        opportunity_id=identifier, provider="ashby", board_token="example",
        title="Engineer", source_url=url,
    )


def test_deduplication_keeps_first_source_and_preserves_distinct_query_ids():
    from app.services.opportunity_deduplication import deduplicate_listings

    first = listing("ashby:example:1", "https://jobs.ashbyhq.com/example/1")
    duplicate = listing("ashby:example:2", "https://jobs.ashbyhq.com/example/1/#details")
    other = listing("ashby:example:3", "https://jobs.ashbyhq.com/example/1?job=3")
    jobs, removed = deduplicate_listings([first, duplicate, other])
    assert jobs == [first, other]
    assert removed == 1


def test_empty_discovery_has_no_duplicates():
    from app.services.opportunity_deduplication import deduplicate_listings

    assert deduplicate_listings([]) == ([], 0)
