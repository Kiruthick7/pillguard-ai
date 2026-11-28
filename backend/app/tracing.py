"""
===============================================================================
FEATURE: Distributed Correlation ID & Request Tracing Middleware
===============================================================================
This module implements production distributed tracing across the FastAPI backend.
Every incoming request receives or inherits an `X-Correlation-ID` header.
This correlation ID is stored in Python's `contextvars`, automatically injected
into every application log message, recorded in DuckDB audit logs, and attached
to outbound response headers.

Use Cases:
1. End-to-end request tracing: Tracing a single user upload through the Decision 1
   gate, Gemini 4 extraction, DuckDB Silver write, ML anomaly check, and webhook dispatch.
2. Debuggability: Developers and operators can filter logs by correlation ID to see
   the complete execution lifecycle of any request.
===============================================================================
"""

from __future__ import annotations

import contextvars
import uuid
from typing import Callable
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

_CORRELATION_ID_CTX: contextvars.ContextVar[str] = contextvars.ContextVar(
    "correlation_id", default="system-init"
)


def get_current_correlation_id() -> str:
    """Return the active correlation ID for the current thread / async task."""
    return _CORRELATION_ID_CTX.get()


def set_current_correlation_id(corr_id: str) -> None:
    """Explicitly set the correlation ID for background tasks or workers."""
    _CORRELATION_ID_CTX.set(corr_id)


class CorrelationIdMiddleware(BaseHTTPMiddleware):
    """FastAPI middleware that extracts or generates X-Correlation-ID per request."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        corr_id = request.headers.get("X-Correlation-ID") or f"req_{uuid.uuid4().hex[:12]}"
        token = _CORRELATION_ID_CTX.set(corr_id)
        try:
            response = await call_next(request)
            response.headers["X-Correlation-ID"] = corr_id
            return response
        finally:
            _CORRELATION_ID_CTX.reset(token)
