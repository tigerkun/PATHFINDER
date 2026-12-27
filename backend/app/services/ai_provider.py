from __future__ import annotations

import logging
import os
from typing import Protocol

from app.llm import LLMConfig, complete_json, resolve_api_key
from services.ai_service import AIReport, AIService

logger = logging.getLogger(__name__)


class AIProvider(Protocol):
    async def analyze(self, metrics: dict, context: dict) -> dict: ...

    def get_metadata(self) -> dict: ...


class GeminiAIProvider:
    """Gemini-first career analysis with a schema-validated NVIDIA NIM fallback."""

    def __init__(self):
        self._service = AIService()

    def _nvidia_config(self) -> LLMConfig | None:
        api_key = resolve_api_key({}, "nvidia_nim")
        if not api_key:
            return None
        model = os.getenv(
            "NVIDIA_NIM_MODEL",
            "nvidia/nemotron-3.5-lightning-30b-a3b",
        ).strip()
        api_base = os.getenv(
            "NVIDIA_NIM_API_BASE",
            "https://integrate.api.nvidia.com/v1",
        ).strip()
        if not model or not api_base:
            return None
        return LLMConfig(
            provider="nvidia_nim",
            model=model,
            api_key=api_key,
            api_base=api_base,
        )

    @staticmethod
    def _validate_report(data: dict) -> dict:
        """Reject incomplete or malformed fallback output before it reaches users."""
        return AIReport.model_validate(data).model_dump()

    async def analyze(self, metrics: dict, context: dict) -> dict:
        try:
            primary_result = await self._service.analyze(metrics, context)
            if isinstance(primary_result, dict) and "error" not in primary_result:
                return primary_result
            primary_error = (
                primary_result.get("error", "Gemini returned an invalid response.")
                if isinstance(primary_result, dict)
                else "Gemini returned an invalid response."
            )
        except Exception as exc:
            primary_error = f"Gemini request failed ({type(exc).__name__})."

        fallback_config = self._nvidia_config()
        if fallback_config is None:
            return {
                "error": (
                    f"{primary_error} NVIDIA NIM fallback is unavailable: "
                    "NVIDIA_API_KEY or fallback configuration is missing."
                )
            }

        try:
            report = await complete_json(
                prompt=self._service._build_prompt(metrics, context),
                system_prompt=(
                    "You are Pathfinder's fallback career-analysis provider. "
                    "Return a complete report matching every required field. "
                    "Use only the supplied evidence and do not invent facts."
                ),
                config=fallback_config,
                max_tokens=2048,
                retries=1,
                schema_type="pathfinder_report",
                response_validator=self._validate_report,
            )
            logger.info("Pathfinder analysis completed using NVIDIA NIM fallback.")
            return report
        except Exception as exc:
            logger.warning(
                "Pathfinder NVIDIA NIM fallback failed (%s).",
                type(exc).__name__,
            )
            return {
                "error": (
                    f"{primary_error} NVIDIA NIM fallback failed "
                    f"({type(exc).__name__})."
                )
            }

    def get_metadata(self) -> dict:
        metadata = self._service.get_metadata()
        metadata["provider"] = "gemini_with_nvidia_nim_fallback"
        metadata["fallback_provider"] = "nvidia_nim"
        return metadata
