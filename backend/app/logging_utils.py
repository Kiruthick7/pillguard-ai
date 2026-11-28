"""
===============================================================================
FEATURE: Structured Function & GenAI Call Audit Logging
===============================================================================
This module implements consistent, production-grade INFO-level observability
across the entire VyaparSathi AI application. Every business function call and
every Google GenAI API call (both Interactions API and Decisions API) is logged
with its inputs, configuration, and outputs—while strictly stripping inline
binary/base64 payloads so logs remain readable, fast, and secure.

Use Cases:
1. Function-call traceability: Automatically log entry parameters and execution
   timing at INFO level for ETL steps, statistical ML jobs, SQL queries, and
   human-approval transitions using `@log_function_call`.
2. GenAI transparency & compliance: Log exact model ID, prompt/input text,
   generation/decision config, interaction IDs, and model outputs at INFO level.
3. Inline-data stripping: Recursively redact raw base64 `data` blobs from image,
   audio, PDF, or video payloads (preserving `mime_type`, `type`, and byte length)
   before writing logs.
===============================================================================
"""

from __future__ import annotations

import functools
import inspect
import json
import logging
import time
from typing import Any, Callable, TypeVar

from app.config import SETTINGS

F = TypeVar("F", bound=Callable[..., Any])


def configure_logging() -> logging.Logger:
    """Configure root and application loggers at the configured INFO level."""
    level = getattr(logging, SETTINGS.log_level.upper(), logging.INFO)
    logging.basicConfig(
        level=level,
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        force=True,
    )
    logger = logging.getLogger("pillguard")
    logger.setLevel(level)
    return logger


APP_LOGGER = configure_logging()


def strip_inline_data(obj: Any, max_str_len: int = 1200) -> Any:
    """Recursively strip inline binary/base64 data from nested payloads for safe logging.

    Preserves structural metadata such as `type`, `mime_type`, `uri`, and replaces
    raw `data` fields or raw bytes with a concise byte-length placeholder.
    """
    if isinstance(obj, bytes):
        return f"<bytes len={len(obj)}>"
    if isinstance(obj, dict):
        sanitized: dict[str, Any] = {}
        for key, value in obj.items():
            if key in {"data", "inline_data", "b64", "base64"} and isinstance(value, (str, bytes)):
                sanitized[key] = f"<stripped inline data len={len(value)}>"
            elif key == "api_key":
                sanitized[key] = "<redacted>"
            else:
                sanitized[key] = strip_inline_data(value, max_str_len=max_str_len)
        return sanitized
    if isinstance(obj, (list, tuple)):
        return [strip_inline_data(item, max_str_len=max_str_len) for item in obj]
    if hasattr(obj, "model_dump"):
        return strip_inline_data(obj.model_dump(), max_str_len=max_str_len)
    if isinstance(obj, str):
        if len(obj) > max_str_len:
            return f"{obj[:max_str_len]}... <truncated total_len={len(obj)}>"
        return obj
    return obj


def _safe_json(value: Any) -> str:
    """Serialize sanitized Python values into compact JSON strings for logging."""
    try:
        return json.dumps(strip_inline_data(value), default=str, ensure_ascii=False)
    except Exception:
        return repr(strip_inline_data(value))


def log_function_call(func: F) -> F:
    """Decorator that logs function calls with bound parameters at INFO level."""
    signature = inspect.signature(func)
    logger = logging.getLogger(f"vyaparsathi.{func.__module__}")

    @functools.wraps(func)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        from app.tracing import get_current_correlation_id
        corr_id = get_current_correlation_id()
        bound = signature.bind_partial(*args, **kwargs)
        bound.apply_defaults()
        params = {
            k: v
            for k, v in bound.arguments.items()
            if k not in {"self", "cls", "conn"}
        }
        logger.info("[%s] CALL %s params=%s", corr_id, func.__qualname__, _safe_json(params))
        started = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed_ms = (time.perf_counter() - started) * 1000.0
        logger.info("[%s] DONE %s elapsed_ms=%.1f", corr_id, func.__qualname__, elapsed_ms)
        return result

    return wrapper  # type: ignore[return-value]


def log_genai_call(
    *,
    api_surface: str,
    model: str,
    prompt_or_input: Any,
    config: dict[str, Any] | None,
    output: Any,
    latency_ms: float | None = None,
) -> None:
    """Log every Google GenAI API request and response at INFO level with inline data stripped."""
    from app.tracing import get_current_correlation_id
    corr_id = get_current_correlation_id()
    logger = logging.getLogger("vyaparsathi.genai")
    payload = {
        "correlation_id": corr_id,
        "api_surface": api_surface,
        "model": model,
        "input": strip_inline_data(prompt_or_input),
        "config": strip_inline_data(config or {}),
        "output": strip_inline_data(output),
        "latency_ms": round(latency_ms, 1) if latency_ms is not None else None,
    }
    logger.info("[%s] GENAI_CALL %s", corr_id, _safe_json(payload))
