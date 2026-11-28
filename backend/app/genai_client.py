"""
===============================================================================
FEATURE: Centralized Google GenAI Client & Audited Invocation Layer
===============================================================================
This module provides the sole gateway to Google's GenAI SDK (`google-genai`).
It manages both the stable `v1` client (Interactions API for Gemini 4 models)
and the `v1beta` client (Decisions API for `gemini-decision-1` and Managed
Agents), while enforcing strict INFO-level telemetry with inline-data stripping.

Use Cases:
1. Checking whether `GEMINI_API_KEY` is configured before invoking live APIs.
2. Wrapping `client.interactions.create(...)` and `beta_client.decisions.create(...)`
   so every model name, prompt/input, generation config, and response is logged
   at INFO level without dumping base64 image/PDF bytes.
3. Enforcing Gemini 4 rules: never passes legacy `temperature`, `top_p`, `top_k`,
   or `thinking_budget` parameters.
===============================================================================
"""

from __future__ import annotations

import time
from typing import Any

from google import genai

from app.circuit_breaker import GENAI_CIRCUIT_BREAKER
from app.config import SETTINGS, get_gemini_api_key
from app.logging_utils import log_function_call, log_genai_call


class GeminiApiKeyMissingError(RuntimeError):
    """Raised when a live Gemini API call is requested without GEMINI_API_KEY set."""


def is_gemini_configured() -> bool:
    """Return True if a usable GEMINI_API_KEY is available in the environment."""
    return get_gemini_api_key() is not None


@log_function_call
def get_stable_client() -> genai.Client:
    """Create a Google GenAI v1 client for Interactions API calls."""
    api_key = get_gemini_api_key()
    if not api_key:
        raise GeminiApiKeyMissingError(
            "GEMINI_API_KEY is not configured. Add it to .env or export it to run live Gemini 4 calls."
        )
    return genai.Client(api_key=api_key)


@log_function_call
def get_beta_client() -> genai.Client:
    """Create a Google GenAI v1beta client for Decisions API and Managed Agents."""
    api_key = get_gemini_api_key()
    if not api_key:
        raise GeminiApiKeyMissingError(
            "GEMINI_API_KEY is not configured. Add it to .env or export it to run live Gemini Decision 1 calls."
        )
    return genai.Client(api_key=api_key, http_options={"api_version": SETTINGS.genai_beta_api_version})


@log_function_call
@GENAI_CIRCUIT_BREAKER
def invoke_interaction(
    *,
    model: str,
    input_payload: Any,
    system_instruction: str | None = None,
    tools: list[dict[str, Any]] | None = None,
    response_format: dict[str, Any] | None = None,
    generation_config: dict[str, Any] | None = None,
    previous_interaction_id: str | None = None,
) -> Any:
    """Call `client.interactions.create` and log full request/response metadata at INFO."""
    client = get_stable_client()
    kwargs: dict[str, Any] = {
        "model": model,
        "input": input_payload,
    }
    if system_instruction:
        kwargs["system_instruction"] = system_instruction
    if tools:
        kwargs["tools"] = tools
    if response_format:
        kwargs["response_format"] = response_format
    if generation_config:
        kwargs["generation_config"] = generation_config
    if previous_interaction_id:
        kwargs["previous_interaction_id"] = previous_interaction_id

    started = time.perf_counter()
    interaction = client.interactions.create(**kwargs)
    latency_ms = (time.perf_counter() - started) * 1000.0

    output_summary = {
        "interaction_id": getattr(interaction, "id", None),
        "status": getattr(interaction, "status", None),
        "output_text": getattr(interaction, "output_text", None),
        "steps": [
            {
                "type": getattr(s, "type", None),
                "name": getattr(s, "name", None),
                "arguments": getattr(s, "arguments", None),
            }
            for s in (getattr(interaction, "steps", None) or [])
        ],
    }
    log_genai_call(
        api_surface="interactions.create (v1)",
        model=model,
        prompt_or_input=input_payload,
        config={
            "system_instruction": system_instruction,
            "tools": [t.get("name") for t in (tools or [])],
            "response_format": bool(response_format),
            "generation_config": generation_config,
            "previous_interaction_id": previous_interaction_id,
        },
        output=output_summary,
        latency_ms=latency_ms,
    )
    return interaction


@log_function_call
@GENAI_CIRCUIT_BREAKER
def invoke_decisions(
    *,
    model: str,
    input_payload: Any,
    questions: dict[str, dict[str, Any]],
) -> Any:
    """Call `beta_client.decisions.create` (v1beta) and log inputs/probabilities at INFO."""
    beta_client = get_beta_client()
    started = time.perf_counter()
    result = beta_client.decisions.create(
        model=model,
        input=input_payload,
        questions=questions,
    )
    latency_ms = (time.perf_counter() - started) * 1000.0

    answers_summary = {}
    for q_key, ans in (getattr(result, "answers", None) or {}).items():
        answers_summary[q_key] = {
            "type": getattr(ans, "type", None),
            "noul": getattr(ans, "noul", None),
            "choice": getattr(ans, "choice", None),
            "score": getattr(ans, "score", None),
            "confidence": getattr(ans, "confidence", None),
        }

    log_genai_call(
        api_surface="decisions.create (v1beta)",
        model=model,
        prompt_or_input=input_payload,
        config={"questions": questions},
        output=answers_summary,
        latency_ms=latency_ms,
    )
    return result
