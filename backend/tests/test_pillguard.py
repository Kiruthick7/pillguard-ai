"""
=============================================================================
TEST SUITE: PillGuard AI Family Medicine Table Safety & Salt Duplication
=============================================================================
Covers:
1. Fuzzy brand & active chemical salt matching.
2. Clinical salt duplication detection (e.g. Paracetamol toxicity).
3. Drug-drug clash prevention (Thyroid + Calcium, NSAID + Blood Thinner).
4. Daily timetable generation with meal-timing logic.
5. Jan Aushadhi generic substitution & price arbitrage.
6. REST API contracts, security headers, upload constraints & input sanitization.
=============================================================================
"""

import io
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.pillguard_engine import (
    MEDICINE_DATABASE,
    PRELOADED_MEDICINE_TRAYS,
    analyze_medicine_cabinet,
    match_medicine_by_text,
)


def test_match_medicine_fuzzy():
    # Exact brand
    m1 = match_medicine_by_text("Dolo 650")
    assert m1 is not None
    assert m1.brand_name == "Dolo 650"
    assert "Paracetamol" in m1.active_salt

    # Lowercase & colloquial
    m2 = match_medicine_by_text("glycomet 500")
    assert m2 is not None
    assert "Metformin" in m2.active_salt

    # Thyroid
    m3 = match_medicine_by_text("thyronorm")
    assert m3 is not None
    assert "Levothyroxine" in m3.active_salt


def test_salt_duplication_detection_paracetamol():
    # Patient taking both Dolo 650 and Calpol 650
    result = analyze_medicine_cabinet(["Dolo 650", "Calpol 650"])
    assert result["has_critical_alerts"] is True
    assert len(result["duplication_alerts"]) >= 1

    alert = result["duplication_alerts"][0]
    assert alert["salt_name"] == "Paracetamol"
    assert "Dolo 650" in alert["medicines_involved"]
    assert "Calpol 650" in alert["medicines_involved"]
    assert alert["total_combined_strength_mg"] == 1300.0


def test_drug_interaction_thyroid_and_calcium():
    # Mom taking Thyronorm 50 mcg and Shelcal 500 (Calcium)
    result = analyze_medicine_cabinet(["Thyronorm 50 mcg", "Shelcal 500", "Pan 40"])
    assert len(result["interaction_alerts"]) >= 1

    # Check for thyroid absorption blocker alert
    thyroid_clash = next(
        (a for a in result["interaction_alerts"] if "Thyroid" in a["title"]),
        None,
    )
    assert thyroid_clash is not None
    assert "Shelcal 500" in thyroid_clash["medicines"] or "Thyronorm 50 mcg" in thyroid_clash["medicines"]
    assert "absorption" in thyroid_clash["description"].lower()


def test_drug_interaction_blood_thinner_and_nsaid():
    # Dad taking Ecosprin (Aspirin blood thinner) and Combiflam (Ibuprofen NSAID)
    result = analyze_medicine_cabinet(["Ecosprin 75", "Combiflam"])
    assert len(result["interaction_alerts"]) >= 1

    bleed_clash = next(
        (a for a in result["interaction_alerts"] if "Bleeding" in a["title"] or "Gastric" in a["title"]),
        None,
    )
    assert bleed_clash is not None
    assert bleed_clash["severity"] == "HIGH"


def test_elderly_daily_timetable_generation():
    # Full multi-prescription tray
    result = analyze_medicine_cabinet([
        "Thyronorm 50 mcg",
        "Pan 40",
        "Glycomet 500 SR",
        "Telma 40",
        "Atorva 10",
        "Shelcal 500",
    ])
    timetable = result["timetable"]

    # Thyronorm and Pan 40 should be early morning empty stomach
    early_meds = [m["brand_name"] for m in timetable["early_morning"]["medicines"]]
    assert "Thyronorm 50 mcg" in early_meds
    assert "Pan 40" in early_meds

    # Atorva 10 (cholesterol) should be at night
    night_meds = [m["brand_name"] for m in timetable["night"]["medicines"]]
    assert "Atorva 10" in night_meds


def test_jan_aushadhi_generic_savings_calculation():
    # Branded medicines: Glycomet, Telma, Atorva, Pan 40
    result = analyze_medicine_cabinet(["Glycomet 500 SR", "Telma 40", "Atorva 10", "Pan 40"])
    generic_info = result["generic_arbitrage"]

    assert generic_info["branded_monthly_total_inr"] > 500.0
    assert generic_info["jan_aushadhi_monthly_total_inr"] < generic_info["branded_monthly_total_inr"]
    assert generic_info["total_monthly_savings_inr"] > 300.0
    assert generic_info["savings_percentage"] >= 65


def test_pillguard_api_endpoints():
    client = TestClient(app)

    # 1. Trays endpoint
    resp_trays = client.get("/api/pillguard/trays")
    assert resp_trays.status_code == 200
    trays = resp_trays.json().get("trays", [])
    assert len(trays) >= 3

    # 2. Analyze endpoint
    resp_analyze = client.post("/api/pillguard/analyze", json={
        "medicines": ["Dolo 650", "Calpol 650", "Pan 40"]
    })
    assert resp_analyze.status_code == 200
    data = resp_analyze.json()
    assert data["total_medicines_scanned"] == 3
    assert data["has_critical_alerts"] is True
    assert len(data["duplication_alerts"]) >= 1

    # 3. Catalog endpoint
    resp_cat = client.get("/api/pillguard/catalog")
    assert resp_cat.status_code == 200
    cat = resp_cat.json().get("catalog", [])
    assert len(cat) >= 15


# =============================================================================
# SECURITY & COMPLIANCE REGRESSION TESTS
# =============================================================================

def test_security_headers_injected():
    client = TestClient(app)
    response = client.get("/api/livez")
    assert response.status_code == 200
    headers = response.headers

    assert headers.get("x-content-type-options") == "nosniff"
    assert headers.get("x-frame-options") == "DENY"
    assert headers.get("referrer-policy") == "strict-origin-when-cross-origin"
    assert "camera=(self)" in headers.get("permissions-policy", "")
    assert "default-src 'self'" in headers.get("content-security-policy", "")


def test_upload_invalid_mime_rejected():
    client = TestClient(app)
    # Upload a shell script masquerading as an image
    fake_script = b"#!/bin/bash\necho 'exploit'\n"
    response = client.post(
        "/api/pillguard/snap",
        files={"file": ("malicious.sh", fake_script, "text/x-shellscript")},
    )
    assert response.status_code == 400
    assert "Invalid image format" in response.json()["detail"]


def test_upload_valid_png_magic_bytes_accepted():
    client = TestClient(app)
    # Valid minimal 1x1 PNG bytes
    valid_png = (
        b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
        b"\x08\x06\x00\x00\x00\x1f\x15c4\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05"
        b"\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
    )
    response = client.post(
        "/api/pillguard/snap",
        files={"file": ("table_test.png", valid_png, "image/png")},
    )
    assert response.status_code == 200
    assert "total_medicines_scanned" in response.json()


def test_pydantic_input_validation_empty_medicines():
    client = TestClient(app)
    # Invalid empty payload for analyze
    response = client.post("/api/pillguard/analyze", json={"medicines": []})
    assert response.status_code == 422  # Unprocessable Entity (min_length=1)


def test_health_probe_contracts():
    client = TestClient(app)
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "healthy"
    assert data["service"] == "pillguard-ai"
    assert isinstance(data["gemini_configured"], bool)
    assert "gemini-2.5-flash" in data["active_models"]
