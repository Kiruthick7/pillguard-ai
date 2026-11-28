# PillGuard AI — System Design & Clinical Feature Architecture

**Target Domain:** Multimodal Family Medicine Safety, Salt Duplication Prevention & PMBJP Jan Aushadhi Generic Arbitrage  
**Track:** Gemini 4 Sprints — Bangalore Edition (Main Track)  
**Core Principle:** Augment physical medicine strips on the family dining table with Gemini Multimodal Vision and clinical pharmacokinetic guardrails. Never let an LLM hallucinate medical dosages or prices; ground every interaction in deterministic medical taxonomy and the official PMBJP National Formulary.

---

## 1. End-to-End System Architecture

```
[ Dining Table Blister Packs / Doctor's Prescription Slip ]
                           │
                           ▼
 ┌─────────────────────────────────────────────────────────┐
 │        (1) GEMINI FLASH MULTIMODAL VISION LAYER         │
 │   • Sub-900ms Vision OCR of foil text & dosage strengths│
 │   • Specular reflection & glare confidence detection    │
 │   • Natural language voice & transcription ingestion   │
 └─────────────────────────┬───────────────────────────────┘
                           │
                           ▼
 ┌─────────────────────────────────────────────────────────┐
 │     (2) PHARMACOKINETIC SAFETY & DUPLICATION ENGINE     │
 │   • Chemical Salt Grouping (e.g. Paracetamol saturation)│
 │   • Maximum Daily & Single-Dose Toxicity Thresholds     │
 │   • Drug-Drug Interaction Matrix (Absorption chelation, │
 │     gastric bleed risk, duplicate NSAIDs)              │
 └─────────────────────────┬───────────────────────────────┘
                           │
                           ▼
 ┌─────────────────────────────────────────────────────────┐
 │     (3) MULTIMODAL FUSION & INTERACTIVE RESOLUTION      │
 │   • 1-Tap Active Resolver (Omit duplicate, sync state)  │
 │   • Doctor Rx Cross-Check (Strips vs Doctor slip)       │
 │   • Emergency Poison SOS with NAC 8-Hour Window         │
 └─────────────────────────┬───────────────────────────────┘
                           │
                           ▼
 ┌─────────────────────────────────────────────────────────┐
 │     (4) ACCESSIBILITY & ECONOMIC EMPOWERMENT            │
 │   • Vernacular Spoken Routine (Native Indian TTS)       │
 │   • High-Contrast Fridge Magnet Chart (WhatsApp/Print)  │
 │   • PMBJP Jan Aushadhi Generic Substitution (70-85% off)│
 └─────────────────────────────────────────────────────────┘
```

---

## 2. Core Clinical Guardrails & Rules Engine

1. **Paracetamol Overdose Prevention:**
   - Single-dose threshold: > 1,000 mg is flagged as `CRITICAL OVERDOSE`.
   - Combination brands (e.g., Dolo 650 + Calpol 650 + Combiflam) are grouped under the Paracetamol chemical salt family.
   - Interactive 1-Tap Resolver allows selecting one brand, automatically striking through the duplicate and updating daily timetable timings.
2. **Thyroid & Chelation Interactions:**
   - Levothyroxine (Thyronorm) must be separated by at least 4 hours from Calcium supplements (Shelcal 500) and antacids (Pan 40) to prevent gut absorption binding.
3. **NSAID & Blood Thinner Bleed Guard:**
   - Detects concurrent Aspirin (Ecosprin 75) and Ibuprofen (Combiflam) to prevent gastric ulceration and bleeding.
4. **PMBJP Jan Aushadhi Government Generic Grounding:**
   - Grounded against the BPPI 2024 PMBJP national formulary.
   - Calculates exact monthly family savings without LLM hallucination.

---

## 3. Technology Stack

- **Backend:** FastAPI (Python 3.11), Pydantic v2, Google GenAI SDK (`google-genai`), Uvicorn.
- **Frontend:** React 18, TypeScript, TailwindCSS, Lucide React, Vite.
- **Security:** OWASP Top 10 hardened, strict MIME magic-bytes checking, security headers, rate limiting.
- **Deployment:** Google Cloud Run (Containerized multi-stage Docker build).
