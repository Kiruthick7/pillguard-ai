# 🛡️ PillGuard AI (पिलगार्ड एआई)
### Multimodal Family Medicine Safety, Salt Duplication & PMBJP Generic Arbitrage Engine
**Built for the Google DeepMind & Google Cloud — Gemini 4 Sprints (Bangalore Edition)**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Google%20Cloud%20Run-4285F4?style=flat&logo=googlecloud)](https://pillguard-ai-nxqefqwqhq-el.a.run.app)
[![Demo Video](https://img.shields.io/badge/Demo%20Video-Loom%20Walkthrough-625DF5?style=flat&logo=loom)](https://www.loom.com/share/d07993b35254495eb7258d7d4896fd32)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Python%203.11-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20TypeScript%20%2B%20Vite-61DAFB.svg)](https://react.dev/)
[![Gemini](https://img.shields.io/badge/AI%20Engine-Gemini%202.5%20%2F%203.8%20Flash%20Vision-4285F4.svg)](https://ai.google.dev/)
[![Tests](https://img.shields.io/badge/Tests-12%2F12%20Passing-success.svg)](backend/tests/)
[![Security](https://img.shields.io/badge/Security-OWASP%20Hardened-emerald.svg)](docs/PRODUCTION_SECURITY_AUDIT.md)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> 🚀 **Live Demo:** [https://pillguard-ai-nxqefqwqhq-el.a.run.app](https://pillguard-ai-nxqefqwqhq-el.a.run.app)  
> 🎬 **2-Minute Video Walkthrough:** [Watch on Loom](https://www.loom.com/share/d07993b35254495eb7258d7d4896fd32)  
> 🏆 **Kaggle Hackathon Entry:** [Gemini 4 Sprints — Bangalore Edition](https://www.kaggle.com/competitions/gemini-4-sprints-bangalore-edition)

---

## 📌 The Real-World Crisis on the Indian Dining Table

In over 70% of Indian middle-class households, the dining table or refrigerator top serves as the shared family medicine cabinet. Over 60% of elderly parents suffer from polypharmacy, taking 4 to 8 tablets daily for multiple conditions (Diabetes, Hypertension, Thyroid, Heart health, Fever, and Joint pain).

Because pharmaceuticals in India are marketed almost exclusively under proprietary commercial brand names rather than chemical salt names, ordinary families face three dangerous, silent crises every day:

1. **The Dining Table Overdose Trap (Brand Confusion):**
   A family member gets fever: their GP prescribes **Dolo 650**. Two days later, another doctor gives **Calpol 650**, and someone at home gives **Combiflam** for body ache. Because the commercial brand names differ, they take all three together—swallowing over **1,625 mg of Paracetamol in a single meal**, exceeding the 1,000 mg safe liver toxicity ceiling.
   > *Clinical Reality:* According to medical toxicology data from AIIMS and the US FDA, Acetaminophen (Paracetamol) is the #1 cause of acute liver failure worldwide, with 50%+ caused by unintentional brand duplication.

2. **Silent Drug Absorption Clashes:**
   Taking **Thyronorm** (Levothyroxine) alongside **Shelcal 500** (Calcium) or antacids (**Pan 40**) in the morning binds the thyroid hormone in the gut, blunting its absorption by up to 60%.

3. **The Jan Aushadhi Blind Spot:**
   Families spend ₹1,500–₹3,000 monthly on branded medicines when exact WHO-GMP bioequivalent generics at Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP) pharmacies cost 70%–85% less. Seniors cannot read microscopic 4pt font on glossy blister pack foil.

**PillGuard AI** uses Google Gemini Multimodal Vision and clinical pharmacokinetic guardrails to scan physical blister packs on a table, detect toxic duplications and drug clashes, reconcile tabletop pills with doctor prescriptions and voice notes, generate vernacular spoken audio (Hindi, Tamil, Telugu, English), and calculate Jan Aushadhi generic savings.

---

## 🏗️ Technical Architecture

```
                 [ Physical Medicine Strips on Dining Table ]
                                     │
                   (Camera Snap / Voice / Prescription)
                                     ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                        GEMINI MULTIMODAL INGESTION                        │
│   • Gemini 2.5 / 3.8 Flash Vision: Blister Foil OCR & Salt Extraction    │
│   • Foil Glare & Reflection Detection (Active Vision Clarification)       │
│   • Natural Language Voice Extraction (Multilingual Indian Accents)       │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │
                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                   CLINICAL PHARMACOKINETIC SAFETY ENGINE                  │
│   • Salt Duplication & Toxicity Saturation Math (Paracetamol > 1,000mg)   │
│   • Drug-Drug Interaction Matrices (Absorption Chelation & Bleed Risk)    │
│   • 1-Tap Active Brand Resolver (Omit Duplicate, Restore Safe Dose)       │
│   • Emergency SOS Poison Control & NAC Golden Window Guide                │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │
                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                      MULTIMODAL FUSION & ACCESSIBILITY                    │
│   • Doctor Rx Cross-Check (Strips vs Doctor Rx Slip vs Voice Memo)        │
│   • Senior-Friendly Spoken Routine (Native & Phonetic Audio TTS)          │
│   • WhatsApp Fridge Magnet Chart Generator (Markdown & High-Contrast)     │
│   • PMBJP Jan Aushadhi Generic Substitution & Monthly Savings Receipt     │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 🌟 Key Features

1. **Tabletop Vision Scan (Gemini Flash Vision):**
   Place blister packs on a table and snap a photo. Gemini extracts brand names, active chemical salts, and dosage strengths while handling metallic foil reflections.
2. **1-Tap Interactive Brand Conflict Resolver:**
   When duplicates (e.g., Dolo 650 + Calpol 650) are detected, users can tap **`[✓ Keep & Take Dolo 650]`**. Calpol is automatically omitted, restoring Paracetamol levels to safe green limits across both the timetable and voice assistant.
3. **Emergency Poison SOS & Triage:**
   Immediate clinical guidance if accidental double-dosing occurred: N-Acetylcysteine (NAC) golden 8-hour liver protection window and 1-tap dialers for 108 Emergency and AIIMS Poison Information Centre (1800-116-117).
4. **Multimodal Doctor Rx Cross-Check:**
   Triangulates physical tabletop strips against the doctor's written prescription and caregiver voice notes to catch missing or unprescribed pills.
5. **Vernacular Spoken Routine & Fridge Magnet Generator:**
   Speaks schedule instructions with exact timings, food rules, and warm water advice in English, Tamil, Hindi, and Telugu. Exports one-click printable and WhatsApp-ready charts.
6. **Jan Aushadhi Generic Substitution Engine:**
   Grounds branded medicines against the official PMBJP national formulary, calculating monthly family savings with a thermal pharmacy receipt breakdown (cutting ₹527 down to ₹96, saving ₹431 / 82%).

---

## 🔒 Security Hardening & Production Audit

This repository has undergone a strict DevSecOps audit conforming to OWASP Top 10 standards:
- **Zero Exposed Credentials:** Verified zero API keys committed; clean `.gitignore` and sanitized `.env.example`.
- **Upload Protection:** 10MB file size limit and image magic bytes verification (JPEG, PNG, WebP) on `/api/pillguard/snap`.
- **Input Validation:** Strict Pydantic v2 schemas across all API endpoints.
- **HTTP Security Headers:** Automated injection of `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Content-Security-Policy`.
- **DoS / Abuse Throttling:** Sliding-window rate limiter protecting Gemini vision and voice inference endpoints.
- Full details documented in [docs/PRODUCTION_SECURITY_AUDIT.md](docs/PRODUCTION_SECURITY_AUDIT.md).

---

## 🚀 Quickstart & Setup Guide

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm
- Google Gemini API Key ([Get one free at Google AI Studio](https://aistudio.google.com/))

### 1. Clone & Configure Environment
```bash
git clone https://github.com/Kiruthick7/pillguard-ai.git
cd pillguard-ai

# Set up environment variables
cp .env.example .env
# Edit .env and enter your GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Backend Setup & Test Execution
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r pyproject.toml  # or: pip install -e .

# Run all clinical & security regression tests (12/12 passing)
PYTHONPATH=. pytest tests/test_pillguard.py -v

# Start FastAPI backend
python -m uvicorn app.main:app --reload --port 8080
```
Backend runs at `http://localhost:8080`. Interactive OpenAPI documentation available at `http://localhost:8080/docs`.

### 3. Frontend Setup
```bash
# In a new terminal window
cd frontend
npm install
npm run build   # Production bundle verification
npm run dev     # Starts local development server
```
Frontend runs at `http://localhost:5173`.

---

## ☁️ Google Cloud Run Deployment

🔗 **Live Deployed App for Judges:** [https://pillguard-ai-nxqefqwqhq-el.a.run.app](https://pillguard-ai-nxqefqwqhq-el.a.run.app)  
🎬 **2-Minute Demo Video Walkthrough:** [https://www.loom.com/share/d07993b35254495eb7258d7d4896fd32](https://www.loom.com/share/d07993b35254495eb7258d7d4896fd32)

Deploy PillGuard AI directly to Google Cloud Run using your hackathon sprint credits:
```bash
# Authenticate and set project
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Deploy using the automated script
./deploy_cloud_run.sh pillguard-ai asia-south1
```

---

## 📁 Repository Structure

```
├── Dockerfile                     # Multi-stage production container build
├── deploy_cloud_run.sh            # 1-click Google Cloud Run deployment script
├── docker-compose.yml             # Local production container configuration
├── sample_prescriptions/          # Real test images for physical table strips & Rx slip
│   ├── dining_table_medicine_strips.png
│   └── dr_sharma_clinic_prescription.png
├── docs/                          # Security audit and remediation checklist
│   ├── PRODUCTION_SECURITY_AUDIT.md
│   └── SECURITY_REMEDIATION_CHECKLIST.md
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI endpoints, security headers & rate limiting
│   │   ├── pillguard_engine.py    # Pharmacokinetic safety, duplication & PMBJP engine
│   │   ├── pillguard_gemini.py    # Gemini 2.5/3.8 Flash multimodal vision & voice
│   │   ├── schemas.py             # Pydantic v2 input/output validation contracts
│   │   ├── config.py              # Centralized configuration & model registry
│   │   ├── circuit_breaker.py     # GenAI API resilience & fault tolerance
│   │   ├── logging_utils.py       # Safe logging with base64 data redaction
│   │   └── tracing.py             # Distributed correlation ID middleware
│   └── tests/
│       └── test_pillguard.py      # 12 clinical, API, and security regression tests
└── frontend/
    ├── src/
    │   ├── App.tsx                # Main PillGuard application coordinator
    │   ├── api_pillguard.ts       # Typed API client with timeout protection
    │   ├── types_pillguard.ts     # TypeScript clinical and UI models
    │   ├── components/            # Clean, modular React mobile-first views
    │   │   ├── MobileCameraHero.tsx
    │   │   ├── MobileHazardsView.tsx
    │   │   ├── MobileScheduleView.tsx
    │   │   ├── MobileSavingsView.tsx
    │   │   ├── MultimodalCrossCheckView.tsx
    │   │   ├── FridgeMagnetModal.tsx
    │   │   └── MobileHeader.tsx
    │   └── utils/
    │       └── spokenRoutine.ts   # Vernacular voice routine synthesizer
    └── package.json
```

---

## ⚖️ License & Medical Disclaimer
MIT License. **Medical Disclaimer:** PillGuard AI is an AI clinical safety aid and generic savings tool designed for educational, triage, and harm-reduction purposes. It does not replace professional medical advice from licensed physicians. In emergencies, call 108 or the National Poison Information Centre immediately.
