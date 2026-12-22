<div align="center">

<h1>MedLens</h1>

<p><b>Scan any medicine strip to verify its active ingredients, catch accidental duplicate overdoses, and get FDA &amp; PubChem-backed citations — without LLM hallucination.</b></p>

<p>
  <a href="https://med-lens-drab.vercel.app"><b>Try Live Demo (No Sign-Up)</b></a> &middot;
  <a href="https://medlens-backend-5iv4.onrender.com/docs">API Docs</a> &middot;
  <a href="#-quick-start">Quick Start</a> &middot;
  <a href="#-architecture">Architecture</a> &middot;
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p>
  <a href="https://github.com/UdeepChowdary/MedLens/releases/latest"><img src="https://img.shields.io/github/v/release/UdeepChowdary/MedLens?style=flat-square" alt="Latest Release"/></a>
  <a href="https://med-lens-drab.vercel.app"><img src="https://img.shields.io/badge/demo-live-000000?style=flat-square&logo=vercel" alt="Live Demo"/></a>
  <img src="https://img.shields.io/badge/tests-254%20pytest%20%7C%2025%20vitest%20%7C%206%20e2e-22c55e?style=flat-square" alt="Tests"/>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3b82f6?style=flat-square" alt="MIT License"/></a>
</p>

<br/>

<img src="frontend/public/hero-showcase.webp" alt="MedLens medicine strip scanning and verification showcase" width="880"/>

</div>

---

## Why MedLens Exists

General-purpose LLMs routinely **hallucinate drug salts, confuse brand names with active ingredients, and invent dosages** when reading curved, reflective blister foils.

MedLens flips the approach: **computer vision and deterministic rules extract and verify facts first; AI only explains verified data.**

- **Zero-mock ground truth:** Real uploads never silently fall back to fake data. Blurry or unreadable images return honest uncertainty (`UNABLE_TO_VERIFY` / `NEEDS_CONFIRMATION`) instead of guesses.
- **Deterministic INN normalization:** Maps regional brands (*Dolo 650*, *Combiflam*, *Pan 40*, *Augmentin 625 Duo*) and pharmacopeia aliases (*Paracetamol IP* / *Acetaminophen USP*) to canonical International Nonproprietary Names while preserving exact salt forms.
- **Duplicate therapy alerts:** Compares two medicines side-by-side and flags overlapping active ingredients with total single-dose math (e.g., *Dolo 650* + *Combiflam* = **975 mg Paracetamol**).
- **Section-level clinical provenance:** Every warning and interaction links directly to specific records in **PubChem**, **DailyMed (US FDA SPL)**, **WHO EML**, and **IPC/CDSCO** — never generic homepages.

---

## Quick Start

### Option 1: Try the Live App (30 seconds)
Open **[med-lens-drab.vercel.app](https://med-lens-drab.vercel.app)** and click **Continue as Guest (Demo)** — no account or API key required. Upload a strip photo or search by brand name (*Dolo 650*, *Zerodol-SP*, *Telma 40*).

### Option 2: Run Locally with Docker Compose
```bash
git clone https://github.com/UdeepChowdary/MedLens.git
cd MedLens
docker compose up --build
```
- Web app: [http://localhost:3000](http://localhost:3000)
- FastAPI Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)

### Option 3: Local Dev Setup (Python + Node)

<details>
<summary><b>Expand manual backend &amp; frontend setup</b></summary>

**Prerequisites:** Python 3.11+, Node.js 18.17+ (20 LTS recommended)

**1. Backend (FastAPI)**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows PowerShell: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -c "import sys; sys.path.insert(0, '.'); import asyncio; from app.database.seed import main; asyncio.run(main())"
uvicorn app.main:app --reload --port 8000
```

**2. Frontend (Next.js 16)**
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

Optional: add your own Gemini API key directly in the UI (**+ Add Gemini Key**) for session-only AI explanations and streaming Q&A; standard monograph verification works completely without an API key.

</details>

---

## Key Features

| Feature | What It Does |
| :--- | :--- |
| **Blister Foil OCR & Blur Gate** | OpenCV preprocessing (25 MP cap, deskew, CLAHE contrast) rejects blurry photos (Laplacian variance < 100) before running Tesseract-OCR (with optional PaddleOCR 3.x). |
| **Manual Search Fallback** | Cut or torn strip with no visible text? Search any brand or generic salt to resolve multi-salt compositions (e.g., *Zerodol-SP* → *Aceclofenac 100 mg + Paracetamol 325 mg + Serratiopeptidase 15 mg*). |
| **Explicit Verification States** | Resolves every scan to `VERIFIED`, `PARTIALLY_VERIFIED`, `NEEDS_CONFIRMATION`, or `UNABLE_TO_VERIFY` — with inline salt confirmation (`PATCH /analyses/{id}/confirm`). |
| **Side-by-Side Comparison** | Active salt multiset matching, dosage delta calculation, excipient allergen flags, and duplicate active ingredient warnings. |
| **Strip Metadata Extraction** | Parses `BATCH`, `EXP` (with expired-strip warning), and Indian regulatory schedules (`Schedule H` / `H1`). |
| **Patient-Friendly PDF Reports** | Simplifies raw FDA/MedWatch jargon into readable summaries (with a full technical label toggle) and exports clean PDFs via `jsPDF`. |
| **Hybrid Offline RAG & Agent** | Okapi BM25 + cosine vector store (`512d` hash / `768d` Gemini embeddings) + bidirectional clinical synonyms + autonomous DB tool-calling agent. |
| **Privacy & Accessibility** | Isolated guest demo auth, `DELETE /api/v1/account/data` purge, PWA offline shell, and Playwright + Axe WCAG 2.1 AA verification. |

---

## Architecture

```mermaid
flowchart TD
    subgraph Intake ["1. Multimodal Intake"]
        A1["Packaging Photo + Client Optimizer<br/>(imageOptimizer.ts <=1600px / LiveCamera)"] --> B["OpenCV Preprocessor<br/>(25MP Cap + 15MB Guard)"]
        B --> B1{"Laplacian Variance<br/>sigma^2 >= 100?"}
        B1 -- "No (Blurry)" --> B2["Immediate Intake Rejection<br/>(Camera Guidance Prompt)"]
        B1 -- "Yes (Clear)" --> B3["Deskew & CLAHE Contrast"]
        A2["Manual Medicine Search<br/>(Cut/torn strips)"] --> E
    end

    subgraph Vision ["2. Spatial OCR & Extraction"]
        B3 --> C["OCR Dispatcher<br/>(Async SSE + Zero-Mock)"]
        C --> C1["Default: Tesseract-OCR<br/>(OMP_THREAD_LIMIT=1)"]
        C --> C2["Optional: PaddleOCR 3.x<br/>(OCR_ENABLE_PADDLE)"]
        C1 & C2 --> D["Rule-Based Pharmacopeial Extractor<br/>(BRAND, INGREDIENT, STRENGTH, BATCH, EXP, SCHEDULE)"]
    end

    subgraph Normalization ["3. INN Normalization & Grounding"]
        D --> E["Canonical INN Engine<br/>(RapidFuzz + Salt Graph)"]
        E --> F[("PostgreSQL 16 / SQLite<br/>14 Tables + Alembic 001-006 + pg_trgm")]
        F <--> G["Hybrid BM25 + Vector RAG & Authorities<br/>PubChem · DailyMed FDA · WHO EML · IPC/CDSCO"]
    end

    subgraph Verification ["4. Confidence & Safety States"]
        F --> H["4-Axis Confidence Engine<br/>Optical · Extraction · Identity · Evidence"]
        H --> I["VERIFIED · PARTIALLY_VERIFIED<br/>NEEDS_CONFIRMATION · UNABLE_TO_VERIFY"]
    end

    subgraph Client ["5. Next.js 16 PWA Client"]
        I --> J["Results, Inline Salt Editor, Compare,<br/>Daily Meds, Duplicate Alerts & PDF Export"]
    end
```

### Verification States

| State | Meaning |
| :--- | :--- |
| `VERIFIED` | High OCR clarity (≥ 0.85), confirmed INN identity, exact strength + unit, backed by verified monographs. |
| `PARTIALLY_VERIFIED` | Active ingredient confirmed, but a secondary attribute (e.g., release kinetics or excipients) is unconfirmed. |
| `NEEDS_CONFIRMATION` | Meaningful ambiguity detected (e.g., multiple salt candidates). User confirms inline without re-uploading. |
| `UNABLE_TO_VERIFY` | Foil degraded, blurry, or missing active composition. Refuses to guess or invent facts. |

---

## Authentic Packaging Dataset

Includes a curated dataset of real retail Indian medicines (`Dolo 650`, `Combiflam`, `Pan 40`, `Pan-D`, `Augmentin 625 Duo`, `Azithral 500`, `Cetirizine 10mg`, `Benadryl`, `Ecosprin 75`, `Glycomet 500`, `Montair 10`, `Omez 20`):

- **37 raw packaging files** in [`backend/data/raw/`](backend/data/raw/)
- **18 annotated real-photo eval samples** in [`backend/data/eval/samples_ground_truth.json`](backend/data/eval/samples_ground_truth.json) (paired with [`frontend/public/samples/`](frontend/public/samples/))
- **21 validated bounding-box annotations** (119 GT boxes) in [`backend/data/annotations/`](backend/data/annotations/)
- **Leakage-free family splits** in [`backend/data/splits/`](backend/data/splits/) — Train (15 images, 8 families), Val (3 images, 2 families), Test (3 images, 1 family)

---

## REST API Overview (`/api/v1`)

Interactive OpenAPI docs are available at [`/docs`](https://medlens-backend-5iv4.onrender.com/docs).

| Group | Endpoints |
| :--- | :--- |
| **Health & Ops** | `GET /health`, `GET /health/ready` |
| **Auth & Privacy** | `POST /auth/revoke`, `DELETE /account/data` |
| **Analysis Pipeline** | `POST /analyses` (`?async_mode=true`), `POST /analyses/text`, `GET /analyses`, `GET /analyses/{id}`, `GET /analyses/{id}/status`, `GET /analyses/{id}/stream` (SSE), `PATCH /analyses/{id}/confirm`, `DELETE /analyses/{id}` |
| **Catalog & Compare** | `GET /products/search?q=...`, `GET /products/{id}`, `POST /comparisons` |
| **AI & RAG (BYOK Gemini)** | `POST /personalize`, `POST /personalize/verify-key`, `POST /personalize/chat/stream` (SSE), `POST /personalize/agent/query`, `POST /personalize/rag/query` |
| **Feedback (SQL / Mongo)** | `POST /feedback`, `GET /feedback`, `GET /feedback/{id}`, `PUT /feedback/{id}`, `DELETE /feedback/{id}` |

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS v4, `jsPDF`, PWA Service Worker
- **Backend:** FastAPI, Python 3.11+, Pydantic v2, SQLAlchemy 2.0 Async, Alembic (`001`–`006` + `pg_trgm`)
- **Vision & AI:** OpenCV, Tesseract-OCR (prod default), optional PaddleOCR 3.x, RapidFuzz, hybrid BM25 + cosine RAG, optional Gemini BYOK
- **Storage & Infra:** PostgreSQL 16 (or SQLite locally), optional MongoDB feedback adapter, optional Redis rate limiting, Docker (non-root), Vercel + Render

---

## Testing & CI

All 5 GitHub Actions jobs run via [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

| Suite | Command | Latest Result |
| :--- | :--- | :--- |
| Backend hermetic | `cd backend && python -m pytest tests/ -m "not ocr_real and not postgres" -q --tb=short` | `254 passed, 5 deselected` |
| Real OCR gate | `cd backend && python -m pytest tests/test_ocr_real_eval.py -m ocr_real -v` | `4 passed` |
| PostgreSQL migrations | `cd backend && alembic upgrade head && alembic check && python -m pytest tests/test_migrations_postgres.py -m postgres -v` | `001`–`006` verified, zero drift |
| Frontend unit | `cd frontend && npm test` | `8 files, 25 passed` |
| Lint & build | `cd frontend && npm run lint && npm run build` | `0` errors, `16/16` routes |
| Playwright E2E + Axe | `cd frontend && npm run test:e2e` | `6 passed` (WCAG 2.1 AA) |

---

## Known Limitations

- **Specular glare:** Reflective blister foils can obscure text under direct flash; diffuse ambient lighting is recommended (blurry inputs are rejected at intake).
- **Front vs. back foil:** Over 95% of active ingredient details are printed on the flat back foil; front pocket views are used as negative controls.
- **No bioequivalence claims:** MedLens verifies active ingredient and strength (`mg`) equivalence, never clinical bioequivalence without published pharmacokinetic studies.

---

## Contributing & Documentation

- Contributions are welcome — see [`CONTRIBUTING.md`](CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), [`SECURITY.md`](SECURITY.md), and [`ACCESSIBILITY.md`](ACCESSIBILITY.md).
- Deployment guide: [`DEPLOYMENT.md`](DEPLOYMENT.md) · Architecture specs: [`HLD.md`](HLD.md), [`LLD.md`](LLD.md), [`PRD.md`](PRD.md)
- Academic rubric & milestone mapping: [`docs/kalvium.md`](docs/kalvium.md)

---

## Medical Disclaimer & License

> [!IMPORTANT]
> **MedLens does not provide medical advice or clinical diagnoses.** It is an informational tool for reading and verifying medicine packaging text. Always consult a qualified physician or licensed pharmacist before starting, changing, or stopping any medication.

Released under the [MIT License](LICENSE).

<br/>

<p align="center">
  If MedLens saved you time or gave you a useful reference for building verification-first AI apps, <b>a star helps others find it</b> ⭐
</p>
