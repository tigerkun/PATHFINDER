from app.services.company_research import _normalize_result


def test_company_evidence_preserves_source_pay_units_and_reported_date():
    result = _normalize_result({
        "title": "Pay discussion",
        "url": "https://example.org/pay",
        "description": "₹8–12 lakh per year, reported by one contributor.",
        "metadata": {"publishedTime": "2026-10-12T09:00:00Z"},
    })
    assert result is not None
    assert result.snippet == "₹8–12 lakh per year, reported by one contributor."
    assert result.published_at == "2026-10-12T09:00:00Z"


def test_missing_source_date_stays_unknown():
    result = _normalize_result({
        "title": "Workplace", "url": "https://example.org/workplace",
        "description": "A source snippet",
    })
    assert result is not None
    assert result.published_at is None
