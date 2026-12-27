import pytest
from types import SimpleNamespace

from app.services.ai_provider import GeminiAIProvider


def valid_report():
    return {
        "recommended_role": {
            "title": "Backend Engineer",
            "definition": "Builds server-side systems.",
            "scope": "APIs and data services.",
            "confidence": 72,
        },
        "alternative_roles": [],
        "indian_salary": {
            "fresher": "₹4-8 LPA",
            "mid": "₹10-18 LPA",
            "senior": "₹20-35 LPA",
        },
        "match_pct": 72,
        "profile_score": {
            "overall": 70,
            "activity": 65,
            "diversity": 60,
            "open_source": 55,
            "consistency": 70,
        },
        "strengths": ["Python"],
        "gaps": ["Testing"],
        "action_items": ["Add integration tests"],
        "roadmap": [],
        "top_companies": ["Example Systems"],
        "verdict": "Promising early-career profile.",
    }


@pytest.mark.asyncio
async def test_gemini_success_does_not_call_nvidia(monkeypatch):
    provider = GeminiAIProvider()

    async def primary(_metrics, _context):
        return valid_report()

    provider._service = SimpleNamespace(
        analyze=primary,
        get_metadata=lambda: {"model": "gemini-test", "prompt_version": "test"},
    )

    async def should_not_call(*_args, **_kwargs):
        raise AssertionError("NVIDIA must not run when Gemini succeeds")

    monkeypatch.setattr("app.services.ai_provider.complete_json", should_not_call)
    result = await provider.analyze({}, {})
    assert result["recommended_role"]["title"] == "Backend Engineer"


@pytest.mark.asyncio
async def test_gemini_failure_uses_nvidia_and_validates_schema(monkeypatch):
    provider = GeminiAIProvider()

    async def primary(_metrics, _context):
        return {"error": "Gemini request timed out."}

    provider._service = SimpleNamespace(
        analyze=primary,
        _build_prompt=lambda _metrics, _context: "safe test prompt",
        get_metadata=lambda: {"model": "gemini-test", "prompt_version": "test"},
    )
    monkeypatch.setattr(
        "app.services.ai_provider.resolve_api_key",
        lambda _stored, provider_name: "nvidia-test-key" if provider_name == "nvidia_nim" else "",
    )

    async def fake_complete_json(**kwargs):
        assert kwargs["config"].provider == "nvidia_nim"
        assert kwargs["config"].model == "nvidia/nemotron-3.5-lightning-30b-a3b"
        assert kwargs["config"].api_base == "https://integrate.api.nvidia.com/v1"
        return kwargs["response_validator"](valid_report())

    monkeypatch.setattr("app.services.ai_provider.complete_json", fake_complete_json)
    result = await provider.analyze({"languages": ["Python"]}, {})
    assert result["recommended_role"]["title"] == "Backend Engineer"


@pytest.mark.asyncio
async def test_missing_nvidia_key_returns_clear_error(monkeypatch):
    provider = GeminiAIProvider()

    async def primary(_metrics, _context):
        return {"error": "Gemini request failed (TimeoutError)."}

    provider._service = SimpleNamespace(
        analyze=primary,
        get_metadata=lambda: {"model": "gemini-test", "prompt_version": "test"},
    )
    monkeypatch.setattr("app.services.ai_provider.resolve_api_key", lambda *_args: "")

    result = await provider.analyze({}, {})
    assert "Gemini request failed" in result["error"]
    assert "NVIDIA_API_KEY" in result["error"]


@pytest.mark.asyncio
async def test_invalid_nvidia_report_is_not_returned(monkeypatch):
    provider = GeminiAIProvider()

    async def primary(_metrics, _context):
        return {"error": "Gemini request failed (TimeoutError)."}

    provider._service = SimpleNamespace(
        analyze=primary,
        _build_prompt=lambda _metrics, _context: "safe test prompt",
        get_metadata=lambda: {"model": "gemini-test", "prompt_version": "test"},
    )
    monkeypatch.setattr(
        "app.services.ai_provider.resolve_api_key",
        lambda *_args: "nvidia-test-key",
    )

    async def invalid_complete_json(**kwargs):
        return kwargs["response_validator"]({"recommended_role": {"title": "incomplete"}})

    monkeypatch.setattr("app.services.ai_provider.complete_json", invalid_complete_json)
    result = await provider.analyze({}, {})
    assert "NVIDIA NIM fallback failed" in result["error"]
