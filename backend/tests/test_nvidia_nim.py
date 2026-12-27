"""Focused tests for NVIDIA NIM provider routing."""
from app.llm import (
    LLMConfig,
    _PROVIDERS_WITHOUT_ENV_KEY_FALLBACK,
    _normalize_api_base,
    get_model_name,
    resolve_api_key,
    settings,
)


def test_nvidia_nim_uses_openai_compatible_litellm_route():
    config = LLMConfig(
        provider="nvidia_nim",
        model="nvidia/nemotron-3.5-lightning-30b-a3b",
        api_key="test-nvidia-key",
    )
    assert get_model_name(config) == "openai/nvidia/nemotron-3.5-lightning-30b-a3b"
    assert _normalize_api_base(
        "nvidia_nim",
        "https://integrate.api.nvidia.com/v1",
        config.model,
    ) == "https://integrate.api.nvidia.com/v1"


def test_nvidia_nim_does_not_fall_back_to_unrelated_llm_api_key(monkeypatch):
    monkeypatch.setattr(settings, "llm_api_key", "legacy-provider-key")
    monkeypatch.setattr(settings, "nvidia_api_key", "")
    assert "nvidia_nim" in _PROVIDERS_WITHOUT_ENV_KEY_FALLBACK
    assert resolve_api_key({}, "nvidia_nim") == ""


def test_nvidia_nim_prefers_its_dedicated_environment_key(monkeypatch):
    monkeypatch.setattr(settings, "llm_api_key", "legacy-provider-key")
    monkeypatch.setattr(settings, "nvidia_api_key", "nvidia-env-key")
    assert resolve_api_key({}, "nvidia_nim") == "nvidia-env-key"
