"""
===============================================================================
FEATURE: Resilience & Circuit Breaker Pattern for External / GenAI APIs
===============================================================================
This module implements a stateful Circuit Breaker pattern (CLOSED -> OPEN -> HALF_OPEN)
for outbound calls to the Google GenAI API or external services.

Use Cases:
1. Cascading failure prevention: If Gemini API encounters consecutive rate-limit
   or server errors, the circuit trips to OPEN for a configurable recovery timeout,
   rejecting downstream calls immediately without waiting on network timeouts.
2. Half-Open probe: After the timeout, a single trial request is permitted. If it
   succeeds, the circuit resets to CLOSED; if it fails, it returns to OPEN.
3. Graceful degradation: Allows callers to detect `CircuitBreakerOpenError` and
   execute deterministic heuristic fallbacks (e.g. rule-based CSV mapping).
===============================================================================
"""

from __future__ import annotations

import enum
import functools
import threading
import time
from typing import Any, Callable, TypeVar

from app.logging_utils import APP_LOGGER

F = TypeVar("F", bound=Callable[..., Any])


class CircuitState(str, enum.Enum):
    CLOSED = "CLOSED"        # Normal operation: traffic flows through
    OPEN = "OPEN"            # Tripped: traffic is fast-failed
    HALF_OPEN = "HALF_OPEN"  # Testing: trial request allowed


class CircuitBreakerOpenError(RuntimeError):
    """Raised when an operation is attempted while the circuit breaker is OPEN."""


class CircuitBreaker:
    """Thread-safe circuit breaker monitoring failure counts and recovery windows."""

    def __init__(
        self,
        name: str,
        failure_threshold: int = 4,
        recovery_timeout_sec: float = 30.0,
    ) -> None:
        self.name = name
        self.failure_threshold = failure_threshold
        self.recovery_timeout_sec = recovery_timeout_sec
        self._state = CircuitState.CLOSED
        self._failure_count = 0
        self._last_state_change = time.time()
        self._lock = threading.Lock()

    @property
    def state(self) -> CircuitState:
        with self._lock:
            if self._state == CircuitState.OPEN:
                if (time.time() - self._last_state_change) >= self.recovery_timeout_sec:
                    self._state = CircuitState.HALF_OPEN
                    self._last_state_change = time.time()
                    APP_LOGGER.info(
                        "CIRCUIT_BREAKER %s transitioned OPEN -> HALF_OPEN (probing)", self.name
                    )
            return self._state

    def record_success(self) -> None:
        """Reset failures and close circuit upon successful execution."""
        with self._lock:
            if self._state != CircuitState.CLOSED:
                APP_LOGGER.info("CIRCUIT_BREAKER %s closed after successful probe", self.name)
            self._state = CircuitState.CLOSED
            self._failure_count = 0
            self._last_state_change = time.time()

    def record_failure(self, exc: Exception) -> None:
        """Increment failure counter and trip circuit to OPEN if threshold exceeded."""
        with self._lock:
            self._failure_count += 1
            APP_LOGGER.warning(
                "CIRCUIT_BREAKER %s recorded failure (%d/%d): %s",
                self.name,
                self._failure_count,
                self.failure_threshold,
                exc,
            )
            if self._failure_count >= self.failure_threshold or self._state == CircuitState.HALF_OPEN:
                self._state = CircuitState.OPEN
                self._last_state_change = time.time()
                APP_LOGGER.error(
                    "CIRCUIT_BREAKER %s tripped to OPEN! Fast-failing for %.1fs",
                    self.name,
                    self.recovery_timeout_sec,
                )

    def __call__(self, func: F) -> F:
        """Decorator wrapping a callable in this circuit breaker."""
        @functools.wraps(func)
        def wrapper(*args: Any, **kwargs: Any) -> Any:
            current_state = self.state
            if current_state == CircuitState.OPEN:
                raise CircuitBreakerOpenError(
                    f"Circuit breaker '{self.name}' is OPEN. Fast-failing request."
                )
            try:
                result = func(*args, **kwargs)
                self.record_success()
                return result
            except Exception as exc:
                self.record_failure(exc)
                raise
        return wrapper  # type: ignore[return-value]


GENAI_CIRCUIT_BREAKER = CircuitBreaker("google-genai", failure_threshold=4, recovery_timeout_sec=20.0)
