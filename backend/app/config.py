"""
=============================================================================
PILLGUARD AI: Central Application Configuration & Model Registry
=============================================================================
Centralizes all configurable parameters, model strings, CORS policies,
and upload constraints for PillGuard AI.
=============================================================================
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from project root or backend .env if present.
_PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(_PROJECT_ROOT / ".env")
load_dotenv(Path(__file__).resolve().parents[1] / ".env")


MODEL_IDS: dict[str, str] = {
    # Vision & Multimodal Extraction (Reading tiny glossy blister packs & handwritten Rx slips)
    "vision_workhorse": "gemini-2.5-flash",
    "vision_advanced": "gemini-2.5-flash",
    # Reasoning & Clinical Synthesis
    "reasoning_fast": "gemini-2.5-flash",
    # Vernacular Voice Routine Generation
    "vernacular_voice": "gemini-2.5-flash",
}


@dataclass(frozen=True)
class AppSettings:
    """Immutable application settings loaded from environment with safe defaults."""

    app_name: str = "PillGuard AI"
    environment: str = os.getenv("PILLGUARD_ENV", os.getenv("APP_ENV", "development"))
    log_level: str = os.getenv("PILLGUARD_LOG_LEVEL", "INFO")
    project_root: Path = _PROJECT_ROOT

    # Security & Upload constraints
    max_upload_size_bytes: int = 10 * 1024 * 1024  # 10 MB limit for blister strip / prescription photos
    allowed_image_mimes: tuple[str, ...] = ("image/jpeg", "image/png", "image/webp")
    rate_limit_per_minute: int = 60

    # API keys & endpoints
    gemini_api_key_env: str = "GEMINI_API_KEY"


SETTINGS = AppSettings()


def get_gemini_api_key() -> str | None:
    """Return the configured Gemini API key from environment if non-empty."""
    key = os.getenv(SETTINGS.gemini_api_key_env, "").strip()
    if not key or key == "your_gemini_api_key_here":
        return None
    return key


def get_cors_origins() -> list[str]:
    """Return allowed CORS origins for local React/Vite development and deployed Cloud Run."""
    raw = os.getenv(
        "PILLGUARD_CORS_ORIGINS",
        os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://localhost:8080",
        ),
    )
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins


def is_production() -> bool:
    """Check if running in production mode."""
    return SETTINGS.environment.lower() == "production"
