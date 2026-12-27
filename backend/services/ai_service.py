import asyncio
import os
import json
from typing import Dict

try:
    import google.generativeai as genai  # type: ignore
    GENAI_IMPORT_ERROR = None
except Exception as e:  # pragma: no cover - environment-specific import failures
    genai = None
    GENAI_IMPORT_ERROR = str(e)


from typing import Dict, Any, List
from pydantic import BaseModel, Field

class RoleInfo(BaseModel):
    title: str
    definition: str
    scope: str
    confidence: int

class AltRole(BaseModel):
    title: str
    fit_score: int

class SalaryInfo(BaseModel):
    fresher: str
    mid: str
    senior: str

class ProfileScore(BaseModel):
    overall: int
    activity: int
    diversity: int
    open_source: int
    consistency: int

class RoadmapPhase(BaseModel):
    phase: str
    weeks: str
    focus: str
    tasks: List[str]
    milestone: str

class AIReport(BaseModel):
    recommended_role: RoleInfo
    alternative_roles: List[AltRole]
    indian_salary: SalaryInfo
    match_pct: int
    profile_score: ProfileScore
    strengths: List[str]
    gaps: List[str]
    action_items: List[str]
    roadmap: List[RoadmapPhase]
    top_companies: List[str]
    verdict: str

class AIService:
    MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    PROMPT_VERSION = "2026-12-27.v3"
    REQUEST_TIMEOUT_SECONDS = max(5, min(45, int(os.getenv("GEMINI_TIMEOUT_SECONDS", "20"))))
    MAX_CONCURRENT_REQUESTS = max(1, min(4, int(os.getenv("GEMINI_MAX_CONCURRENT_REQUESTS", "2"))))

    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        self.model = None
        self.init_error = None
        self._semaphore = asyncio.Semaphore(self.MAX_CONCURRENT_REQUESTS)
        if genai is None:
            self.init_error = "Gemini SDK is unavailable."
            return
        if not api_key:
            self.init_error = "GEMINI_API_KEY is not configured on the server."
            return
        try:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel(self.MODEL_NAME)
        except Exception as e:
            self.init_error = "Gemini client initialization failed."

    def get_metadata(self) -> Dict:
        return {
            "model": self.MODEL_NAME,
            "prompt_version": self.PROMPT_VERSION,
        }

    async def analyze(self, metrics: Dict, context: Dict) -> Dict:
        """Make one bounded Gemini request; never fabricate a report or switch providers."""
        if not self.model:
            return {"error": self.init_error or "Gemini client is not initialized."}

        acquired = False
        try:
            await asyncio.wait_for(self._semaphore.acquire(), timeout=2)
            acquired = True
            prompt = self._build_prompt(metrics, context)
            response = await asyncio.wait_for(
                self.model.generate_content_async(
                    prompt,
                    generation_config={
                        "response_mime_type": "application/json",
                        "temperature": 0.2,
                        "max_output_tokens": 2048,
                    },
                ),
                timeout=self.REQUEST_TIMEOUT_SECONDS,
            )
            response_text = getattr(response, "text", None)
            if not response_text:
                return {"error": "Gemini returned an empty response."}
            try:
                parsed = AIReport.model_validate_json(response_text)
            except Exception:
                return {"error": "Gemini returned a response that did not match the required report schema."}
            return parsed.model_dump()
        except asyncio.TimeoutError:
            return {"error": "Gemini request timed out or capacity is currently full. No retry or provider fallback was attempted."}
        except Exception as exc:
            return {"error": f"Gemini request failed ({type(exc).__name__}). No retry or provider fallback was attempted."}
        finally:
            if acquired:
                self._semaphore.release()

    def _build_prompt(self, metrics: Dict, context: Dict) -> str:
        # ... (Keep prompt logic, but remove "Return ONLY JSON" as we use mime_type)
        return f"""
You are an elite 2026 Indian tech recruiter. Analyze this GitHub profile.
GITHUB METRICS: {json.dumps(metrics)}
CONTEXT: {json.dumps(context)}
Output a precise career intelligence report following the requested JSON schema.
"""