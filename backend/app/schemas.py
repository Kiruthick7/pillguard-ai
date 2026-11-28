"""
=============================================================================
PILLGUARD AI: Pydantic v2 Request & Response Data Contracts
=============================================================================
Provides strict validation, input sanitization, and OpenAPI documentation
for all PillGuard AI clinical and multimodal endpoints.
=============================================================================
"""

from __future__ import annotations

from typing import Any, List, Optional
from pydantic import BaseModel, Field, field_validator


class AnalyzeRequest(BaseModel):
    """Payload for analyzing tabletop medicine strips for duplications and clashes."""

    medicines: List[str] = Field(
        ...,
        min_length=1,
        max_length=50,
        description="List of brand names or active salts found on the medicine table.",
    )

    @field_validator("medicines", mode="before")
    @classmethod
    def sanitize_medicines(cls, v: Any) -> List[str]:
        if isinstance(v, str):
            items = [item.strip() for item in v.split(",") if item.strip()]
            return items[:50]
        if isinstance(v, list):
            cleaned = [str(item).strip() for item in v if str(item).strip()]
            return cleaned[:50]
        return []


class CrossCheckRequest(BaseModel):
    """Payload for multi-source clinical reconciliation."""

    medicines: List[str] = Field(
        default_factory=list,
        max_length=50,
        description="Active medicine strips placed on the table.",
    )
    prescription_text: str = Field(
        default="",
        max_length=10000,
        description="OCR or transcription text from the doctor's prescription slip.",
    )
    voice_note: str = Field(
        default="",
        max_length=5000,
        description="Transcription of verbal instructions from doctor or caregiver.",
    )

    @field_validator("medicines", mode="before")
    @classmethod
    def sanitize_medicines(cls, v: Any) -> List[str]:
        if isinstance(v, str):
            return [item.strip() for item in v.split(",") if item.strip()][:50]
        if isinstance(v, list):
            return [str(item).strip() for item in v if str(item).strip()][:50]
        return []


class ParseRequest(BaseModel):
    """Payload for natural language or speech parsing of medicine names."""

    raw_text: str = Field(
        ...,
        min_length=1,
        max_length=5000,
        description="Raw transcribed voice note or typed prescription instructions.",
    )


class VoiceBriefRequest(BaseModel):
    """Payload for generating vernacular synthesized routine speech."""

    analysis: dict[str, Any] = Field(
        default_factory=dict,
        description="Full PillGuard clinical analysis payload.",
    )
    language: str = Field(
        default="hi",
        max_length=10,
        description="Target language code: 'hi' (Hindi), 'ta' (Tamil), 'te' (Telugu), 'en' (English).",
    )

    @field_validator("language")
    @classmethod
    def sanitize_language(cls, v: str) -> str:
        code = v.strip().lower()
        if code not in {"hi", "ta", "te", "en", "kn", "ml"}:
            return "hi"
        return code


class HealthResponse(BaseModel):
    """System health and readiness status."""

    status: str = Field(default="healthy")
    service: str = Field(default="pillguard-ai")
    gemini_configured: bool
    circuit_breaker: str
    active_models: List[str]
