from app.config import settings
from app.llm import LLMConfig, get_model_name, resolve_api_key


def test_model_keys_stay_with_the_selected_provider(monkeypatch):
    monkeypatch.setattr(settings, "openai_api_key", "openai-test")
    monkeypatch.setattr(settings, "gemini_api_key", "gemini-test")
    monkeypatch.setattr(settings, "xai_api_key", "xai-test")
    monkeypatch.setattr(settings, "llm_api_key", "")
    assert resolve_api_key({}, "openai") == "openai-test"
    assert resolve_api_key({}, "gemini") == "gemini-test"
    assert resolve_api_key({}, "xai") == "xai-test"
    assert resolve_api_key({"api_keys": {"xai": "saved-test"}}, "xai") == "saved-test"


def test_xai_model_uses_native_provider_prefix():
    config = LLMConfig(provider="xai", model="grok-4.3", api_key="test")
    assert get_model_name(config) == "xai/grok-4.3"
