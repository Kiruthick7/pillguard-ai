"""
=============================================================================
PILLGUARD AI: FastAPI Application Entrypoint & REST Orchestration
=============================================================================
Production-grade backend for PillGuard AI:
1. Multimodal Tabletop Blister Pack Vision Scan (Gemini 2.5 Flash / 3.8 Flash)
2. Pharmacokinetic Salt Duplication & Critical Interaction Engine
3. Multi-Source Clinical Reconciliation (Doctor Rx slip + Voice + Table strips)
4. Vernacular Senior Routine Synthesizer (Hindi, Tamil, Telugu, English)
5. PMBJP Jan Aushadhi Government Generic Arbitrage Engine (70%-85% savings)
6. Enterprise Security: OWASP Top 10 hardened, strict Pydantic v2 validation,
   magic-bytes upload verification, rate limiting, and security headers.
=============================================================================
"""

from __future__ import annotations

import io
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Dict

from fastapi import FastAPI, File, HTTPException, Request, Response, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.staticfiles import StaticFiles

from app.circuit_breaker import GENAI_CIRCUIT_BREAKER
from app.config import MODEL_IDS, SETTINGS, get_cors_origins, is_production
from app.genai_client import is_gemini_configured
from app.logging_utils import APP_LOGGER, log_function_call
from app.pillguard_engine import (
    MEDICINE_DATABASE,
    PRELOADED_MEDICINE_TRAYS,
    analyze_medicine_cabinet,
    multimodal_cross_check,
)
from app.pillguard_gemini import (
    generate_vernacular_elderly_brief,
    parse_medicine_text_or_voice,
    scan_tabletop_medicines_with_gemini,
)
from app.schemas import (
    AnalyzeRequest,
    CrossCheckRequest,
    HealthResponse,
    ParseRequest,
    VoiceBriefRequest,
)
from app.tracing import CorrelationIdMiddleware, get_current_correlation_id


# =============================================================================
# RATE LIMITER (In-Memory Sliding Window to Prevent DoS & API Quota Drain)
# =============================================================================
class SimpleRateLimiter:
    """Sliding-window rate limiter per client IP address."""

    def __init__(self, max_requests: int = 60, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._clients: Dict[str, list[float]] = {}

    def is_allowed(self, client_ip: str) -> bool:
        now = time.time()
        timestamps = self._clients.get(client_ip, [])
        # Prune expired timestamps
        valid = [t for t in timestamps if now - t < self.window_seconds]
        if len(valid) >= self.max_requests:
            self._clients[client_ip] = valid
            return False
        valid.append(now)
        self._clients[client_ip] = valid
        return True


RATE_LIMITER = SimpleRateLimiter(max_requests=SETTINGS.rate_limit_per_minute, window_seconds=60)


# =============================================================================
# SECURITY HEADERS MIDDLEWARE (OWASP Top 10 Hardening)
# =============================================================================
class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Injects modern HTTP security headers on all responses."""

    async def dispatch(self, request: Request, call_next) -> Response:
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "0"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(self), microphone=(self), geolocation=()"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: blob: https:; "
            "connect-src 'self' https:; "
            "media-src 'self' blob:; "
            "font-src 'self' data:;"
        )
        if is_production():
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response


# =============================================================================
# APPLICATION LIFESPAN & INITIALIZATION
# =============================================================================
@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initializes logging and checks Gemini configuration on boot."""
    gemini_ready = is_gemini_configured()
    APP_LOGGER.info(
        f"Booting {SETTINGS.app_name} [env={SETTINGS.environment}] | "
        f"Gemini API Configured: {gemini_ready} | "
        f"Active Models: {list(MODEL_IDS.values())}"
    )
    yield
    APP_LOGGER.info(f"Shutting down {SETTINGS.app_name} gracefully.")


app = FastAPI(
    title=SETTINGS.app_name,
    version="1.0.0",
    description="Multimodal Family Medicine Safety, Salt Duplication & Jan Aushadhi Arbitrage Engine",
    lifespan=lifespan,
)

# Attach production middlewares in correct execution order
app.add_middleware(CorrelationIdMiddleware)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


# =============================================================================
# HEALTH & READINESS PROBES
# =============================================================================
@app.get("/api/livez", tags=["Ops"])
def livez_probe() -> dict[str, str]:
    """Kubernetes / Cloud Run liveness probe."""
    return {"status": "alive", "correlation_id": get_current_correlation_id()}


@app.get("/api/readyz", tags=["Ops"])
def readyz_probe() -> dict[str, Any]:
    """Kubernetes / Cloud Run readiness probe."""
    return {
        "status": "ready",
        "service": "pillguard-ai",
        "correlation_id": get_current_correlation_id(),
        "circuit_breaker": GENAI_CIRCUIT_BREAKER.state.value,
        "gemini_configured": is_gemini_configured(),
    }


@app.get("/api/health", response_model=HealthResponse, tags=["Ops"])
def health_check() -> HealthResponse:
    """Detailed health check for monitoring and Kaggle writeup automated verification."""
    return HealthResponse(
        status="healthy",
        service="pillguard-ai",
        gemini_configured=is_gemini_configured(),
        circuit_breaker=GENAI_CIRCUIT_BREAKER.state.value,
        active_models=list(set(MODEL_IDS.values())),
    )


# =============================================================================
# PILLGUARD AI CLINICAL & MULTIMODAL ENDPOINTS
# =============================================================================

@app.post("/api/pillguard/analyze", tags=["PillGuard"])
@log_function_call
def pillguard_analyze(req: AnalyzeRequest) -> dict[str, Any]:
    """Analyzes a list of medicine strips for salt duplications, drug clashes, and timetable."""
    return analyze_medicine_cabinet(req.medicines)


@app.post("/api/pillguard/cross-check", tags=["PillGuard"])
@log_function_call
def pillguard_cross_check(req: CrossCheckRequest) -> dict[str, Any]:
    """Reconciles physical tabletop strips against doctor prescription slip and caregiver voice note."""
    return multimodal_cross_check(
        req.medicines,
        prescription_text=req.prescription_text,
        voice_note=req.voice_note,
    )


@app.post("/api/pillguard/snap", tags=["PillGuard"])
@log_function_call
async def pillguard_snap(request: Request, file: UploadFile = File(...)) -> dict[str, Any]:
    """Scans photo of medicine blister packs on a table via Gemini Vision and analyzes."""
    client_ip = request.client.host if request.client else "unknown"
    if not RATE_LIMITER.is_allowed(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Please wait a moment before uploading another photo.",
        )

    # 1. Enforce file size limit
    content = await file.read(SETTINGS.max_upload_size_bytes + 1)
    if len(content) > SETTINGS.max_upload_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image exceeds maximum allowable size of {SETTINGS.max_upload_size_bytes // (1024 * 1024)}MB.",
        )

    # 2. Magic bytes verification (OWASP Arbitrary File Upload prevention)
    if len(content) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty or corrupted.",
        )

    is_jpeg = content.startswith(b"\xff\xd8\xff")
    is_png = content.startswith(b"\x89PNG\r\n\x1a\n")
    is_webp = content.startswith(b"RIFF") and b"WEBP" in content[:16]

    if not (is_jpeg or is_png or is_webp):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image format. Only JPEG, PNG, or WebP images of medicine strips are permitted.",
        )

    mime = file.content_type or ("image/png" if is_png else "image/jpeg")
    scanned = scan_tabletop_medicines_with_gemini(content, mime)
    med_names = [m["brand_name"] for m in scanned if m.get("brand_name")]
    analysis = analyze_medicine_cabinet(med_names)
    analysis["scanned_items"] = scanned
    return analysis


@app.post("/api/pillguard/parse", tags=["PillGuard"])
@log_function_call
def pillguard_parse(req: ParseRequest) -> dict[str, Any]:
    """Parses natural language speech or typed prescription note."""
    med_names = parse_medicine_text_or_voice(req.raw_text)
    return {"medicines": med_names}


@app.get("/api/pillguard/trays", tags=["PillGuard"])
@log_function_call
def pillguard_trays() -> dict[str, Any]:
    """Returns preloaded clinical medicine trays for 1-click test demonstrations."""
    return {"trays": list(PRELOADED_MEDICINE_TRAYS.values())}


@app.post("/api/pillguard/voice-brief", tags=["PillGuard"])
@log_function_call
def pillguard_voice_brief(request: Request, req: VoiceBriefRequest) -> dict[str, Any]:
    """Generates warm, vernacular voice guidance for elderly parents/grandparents."""
    client_ip = request.client.host if request.client else "unknown"
    if not RATE_LIMITER.is_allowed(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Please wait a moment before requesting voice briefing.",
        )
    return generate_vernacular_elderly_brief(req.analysis, language=req.language)


@app.get("/api/pillguard/catalog", tags=["PillGuard"])
@log_function_call
def pillguard_catalog() -> dict[str, Any]:
    """Returns catalog of branded medicines and their Jan Aushadhi generic equivalents."""
    return {
        "catalog": [
            {
                "sku_id": m.sku_id,
                "brand_name": m.brand_name,
                "active_salt": m.active_salt,
                "category": m.category,
                "dosage_mg": m.dosage_mg,
                "branded_mrp": m.branded_mrp_per_strip,
                "strip_size": m.strip_size,
                "jan_aushadhi_name": m.jan_aushadhi_name,
                "jan_aushadhi_price": m.jan_aushadhi_price,
                "recommended_timing": m.recommended_timing,
                "with_food": m.with_food,
            }
            for m in MEDICINE_DATABASE
        ]
    }


# =============================================================================
# PRODUCTION CLOUD RUN STATIC FRONTEND MOUNT
# =============================================================================
_frontend_dist = Path("static_frontend")
if _frontend_dist.exists() and (_frontend_dist / "index.html").exists():
    app.mount("/", StaticFiles(directory="static_frontend", html=True), name="static_frontend")
elif Path("frontend/dist").exists() and (Path("frontend/dist") / "index.html").exists():
    app.mount("/", StaticFiles(directory="frontend/dist", html=True), name="static_frontend")
