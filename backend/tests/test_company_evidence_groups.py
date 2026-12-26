from app.schemas.company_research import CompanyResearchResult
from app.services.company_evidence_groups import group_company_evidence


def result(title: str, url: str, snippet: str = "") -> CompanyResearchResult:
    return CompanyResearchResult(title=title, url=url, snippet=snippet, source_domain="example.com")


def test_groups_unique_sources_without_claiming_verification():
    items = [
        result("Engineering careers", "https://example.com/jobs"),
        result("Engineer salary in India", "https://example.com/pay"),
        result("Work life balance discussion", "https://example.com/reviews"),
        result("Company overview", "https://example.com/about"),
        result("Duplicate", "https://example.com/jobs"),
    ]
    groups = group_company_evidence(items)
    assert groups.openings == [items[0]]
    assert groups.pay == [items[1]]
    assert groups.workplace == [items[2]]
    assert groups.other == [items[3]]


def test_empty_search_has_no_inferred_evidence():
    groups = group_company_evidence([])
    assert not any(groups.model_dump().values())
