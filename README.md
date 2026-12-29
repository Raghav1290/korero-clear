# Kōrero Clear — Health Literacy Translator

> Medical documents, made clear. Plain-English explanations and te reo Māori glossary for every NZ patient.

![Stack](https://img.shields.io/badge/Flask-3.1-teal) ![Gemini](https://img.shields.io/badge/Gemini-2.5--flash-blue) ![React](https://img.shields.io/badge/React-18-61dafb) ![CI](https://github.com/Raghav1290/korero-clear/actions/workflows/ci.yml/badge.svg)

---

## What it does

Patients often receive dense clinical documents — discharge summaries, GP letters, lab results, medication instructions — that are genuinely hard to understand. Kōrero Clear lets a user paste text or upload a photo/PDF of a medical document and returns:

1. **Plain-English summary** — written for low health literacy, no jargon
2. **Te reo Māori glossary** — key medical terms explained in te reo
3. **High-stakes flags** — specific dosing, prognosis, or consent content flagged for professional review
4. **Visible disclaimer** — always present, never buried; links to NZ's real health interpreting service

### Why this framing matters

This is a **health literacy and accessibility tool**, not a certified translation service. AI-generated te reo Māori medical translations can be inaccurate in ways that matter — so Kōrero Clear deliberately:
- Labels every output "AI-generated, not certified" **in the UI itself**
- Links to [Whakarongorau Aotearoa / Language Line (0800 331 551)](https://www.waitematadhb.govt.nz/hospitals-clinics/services/interpreter-services/) for anything high-stakes
- Flags dosing, prognosis, and consent content before the patient acts on it

---

## Architecture

```
Browser (React + Vite)
    │  /api/translate  (Vite proxy → Flask)
    ▼
Flask Backend  ──►  Google Gemini 2.5 Flash (free tier)
    │                 Native multimodal: text / image / PDF
    └──  Structured JSON response
         { plain_english_summary, glossary[], flagged_high_stakes_items[], disclaimer_text }
```

---

## Tech stack

| Layer | Tool |
|---|---|
| Backend | Python · Flask 3.1 · Flask-CORS |
| AI | Google Gemini 2.5 Flash (free tier, multimodal) |
| Frontend | React 18 · Vite 5 · Tailwind CSS 3 |
| Animations | Framer Motion 11 |
| 3D hero | React Three Fiber + Drei |
| CI/CD | GitHub Actions (lint + test + build) |
| Hosting | Docker Compose (backend + nginx frontend) |

---

## Quick start

### Prerequisites
- Python 3.11+
- Node 20+
- A free [Google Gemini API key](https://aistudio.google.com/app/apikey)

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY

python run.py
# → http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

The Vite dev server proxies `/api/*` → `http://localhost:5000` automatically.

### 3. Run tests

```bash
cd backend
pytest -v
# 14 tests, all pass, no network required (Gemini calls mocked)

cd ../frontend
npm test
# 15 tests with Jest, React Testing Library and MSW (API calls mocked)
```

---

## Using Docker Compose

```bash
# Add your key to backend/.env first
docker-compose up --build
# → http://localhost (nginx + Flask)
```

---

## API

### `POST /translate`

**Text input:**
```json
{ "text": "Patient has been prescribed metformin 500mg..." }
```

**File input:** multipart form with `file` field (JPEG, PNG, WebP, GIF, PDF · max 10 MB)

**Response:**
```json
{
  "plain_english_summary": "...",
  "glossary": [
    {
      "term": "metformin",
      "english_explanation": "A medicine that helps lower blood sugar...",
      "te_reo_explanation": "He rongoā e āwhina ana ki te whakaheke i te tōpuni toto..."
    }
  ],
  "flagged_high_stakes_items": [
    "metformin 500mg twice daily — specific dosing; confirm with your prescriber or pharmacist"
  ],
  "disclaimer_text": "⚠️ AI-generated health literacy aid — not a certified medical translation..."
}
```

---

## What a production version would need

- **Review by fluent te reo Māori speakers** — ideally with health/medical vocabulary experience; even informal review is worth mentioning
- **Expansion to Pacific languages** — Samoan, Tongan, Cook Island Māori — with appropriate cultural consultation for each language community
- **Clinical sign-off process** — a qualified clinician reviewing the plain-English summary template and system prompt for accuracy and safety
- **Formal privacy assessment** — document content is sent to Google's Gemini API; production use in a clinical context would require a data processing agreement and potentially de-identification
- **Rate limiting and auth** — the free Gemini tier is 15 RPM; production would need quota management and user auth to prevent abuse

---

## Standards and equity context

This project is built with [Te Whatu Ora's](https://www.tewhatuora.govt.nz/) digital health equity goals in mind:
- NZ's health system serves a population with diverse health literacy levels
- Māori and Pacific peoples experience significant health disparities partly driven by communication barriers
- This tool is a portfolio demonstration of how AI can be applied to accessibility problems in a responsible, caveated way

---

## ⚠️ Disclaimer

**All output is AI-generated and is not a certified medical translation or clinical advice.** For official appointments, consent forms, or anything legally binding, contact:

**Whakarongorau Aotearoa / Language Line: 0800 331 551**
