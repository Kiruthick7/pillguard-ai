# Security Remediation & Production Verification Checklist

| ID | Vulnerability / Issue | Severity | Status | Verification Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Unbounded file uploads on vision scan endpoint | HIGH | **FIXED** | Enforced 10MB limit and magic byte checks for JPEG/PNG/WebP in `main.py`; regression tests `test_upload_invalid_mime_rejected` and `test_upload_valid_png_magic_bytes_accepted` pass. |
| **SEC-02** | Missing HTTP security headers (MIME sniffing, clickjacking) | MEDIUM | **FIXED** | Added `SecurityHeadersMiddleware` with `nosniff`, `DENY`, `strict-origin`, and `CSP`; test `test_security_headers_injected` passes. |
| **SEC-03** | Untyped dictionary inputs on API endpoints | MEDIUM | **FIXED** | Replaced `dict[str, Any]` with Pydantic v2 models (`AnalyzeRequest`, `CrossCheckRequest`, `ParseRequest`, `VoiceBriefRequest`); `test_pydantic_input_validation_empty_medicines` passes. |
| **SEC-04** | API Quota drain / DoS exposure on Gemini calls | MEDIUM | **FIXED** | Added sliding-window IP rate limiter (`SimpleRateLimiter`) on vision and voice briefing endpoints. |
| **SEC-05** | Sensitive API key exposure in repository | HIGH | **FIXED** | Scanned codebase with `grep -rn "AIzaSy"`; ensured `.env` and `backend/.env` are in `.gitignore`; sanitized `README.md` and created `.env.example`. |
| **SEC-06** | Wildcard / permissive CORS policy | LOW | **FIXED** | Configured `get_cors_origins()` reading from `PILLGUARD_CORS_ORIGINS` with restricted default domains. |
| **SEC-07** | Bloated legacy code & database artifacts | LOW | **FIXED** | Purged 18 legacy backend files, 6 legacy tests, 25 dead React components, and 6.8MB DuckDB file. |
| **SEC-08** | Inaccurate package metadata | LOW | **FIXED** | Renamed projects to `pillguard-ai` and `pillguard-frontend` in `pyproject.toml` and `package.json`. |
