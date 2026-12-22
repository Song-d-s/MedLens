# MedLens — Academic Rubric & Weekly Milestone Mapping

> This document holds the Kalvium curriculum mapping and capstone progress references that were previously in the root `README.md`.

- **Concept Map:** [Kalvium Placement Concept Map — Udeep Chowdary](https://docs.google.com/spreadsheets/d/13WBo_AcfModcPEwXeEv3t5lhk8GHuAhoVP11iW3l9As/edit)
- **Progress Tracker:** [`docs/MedLens_Capstone_Progress_Tracker.xlsx`](MedLens_Capstone_Progress_Tracker.xlsx)
- **Live Demo Script:** [`docs/capstone_demo_script.md`](capstone_demo_script.md)

## Mandatory Concepts (14/14)

| Mandatory Concept | Domain | Implementation in MedLens | Source File |
|---|---|---|---|
| **Prompt engineering** (0.2 pts) | AI App Eng | Clinical pharmacologist system persona, multi-variable context framing, and temperature `0.2` constraint | [`backend/app/services/personalization_service.py`](../backend/app/services/personalization_service.py) |
| **Structured outputs** (0.2 pts) | AI App Eng | Native JSON generation (`response_mime_type="application/json"`) validated with Pydantic schemas | [`backend/app/services/personalization_service.py`](../backend/app/services/personalization_service.py) |
| **HTTP status codes used correctly** (0.2 pts) | Backend & System Design | `200 OK`, `201 Created`, `202 Accepted`, `204 No Content`, `400 Bad Request`, `404 Not Found`, `422 Unprocessable` | [`backend/app/api/v1/endpoints/analyses.py`](../backend/app/api/v1/endpoints/analyses.py) |
| **Middleware** (0.2 pts) | Backend & System Design | Custom `@app.middleware("http")` execution timer (`X-Process-Time-Ms`), audit headers, and `CORSMiddleware` | [`backend/app/main.py`](../backend/app/main.py) |
| **Server-side error handling** (0.2 pts) | Backend & System Design | Centralized domain hierarchy (`MedLensException`), custom exception handlers, sanitized responses | [`backend/app/core/errors.py`](../backend/app/core/errors.py) |
| **Git workflow** (0.3 pts) | Engineering Practices | Atomic semantic commits (`feat`, `fix`, `refactor`), feature branches, and pull-request history | Repository Git Log |
| **JavaScript — async/await** (0.1 pts) | Frontend | Non-blocking async/await fetch wrappers, analysis polling, and upload pipelines | [`frontend/lib/api.ts`](../frontend/lib/api.ts) |
| **JavaScript — Event loop** (0.1 pts) | Frontend | Call Stack vs Microtask Queue (`queueMicrotask`) vs Macrotask Queue (`setTimeout`), UI thread yielding | [`frontend/lib/js-concepts.ts`](../frontend/lib/js-concepts.ts) |
| **JavaScript — Hoisting** (0.1 pts) | Frontend | Function declaration hoisting vs `var` (`undefined`) vs `let`/`const` (TDZ) | [`frontend/lib/js-concepts.ts`](../frontend/lib/js-concepts.ts) |
| **JavaScript — Promises vs callbacks** (0.1 pts) | Frontend | Promisification utility (`promisifyFileReader`) replacing callback-based `FileReader.onload` | [`frontend/lib/js-concepts.ts`](../frontend/lib/js-concepts.ts) |
| **React component composition** (0.2 pts) | Frontend | Modular component containment (`DashboardLayout`, `UploadZone`, `FloatingA11yToolbar`, `EvidenceDrawer`) | [`frontend/app/dashboard/scan/page.tsx`](../frontend/app/dashboard/scan/page.tsx) |
| **CRUD operations (Mongo)** (0.2 pts) | NoSQL (Mongo) | Async collection adapter for `scan_feedback` supporting `insert_one`, `find`, `update_one`, `delete_one` | [`backend/app/database/mongodb.py`](../backend/app/database/mongodb.py) |
| **Relational schema design with PK/FK** (0.2 pts) | SQL (Postgres) | Relational database schema with Primary Keys, Foreign Keys, 1:N and N:M join tables | [`backend/app/models/product.py`](../backend/app/models/product.py) |
| **SQL JOINs** (0.2 pts) | SQL (Postgres) | Inner and outer joins across `products`, `product_ingredients`, `ingredients`, and `ingredient_aliases` | [`backend/app/repositories/product_repository.py`](../backend/app/repositories/product_repository.py) |

## Weekly Placement Milestones

| Milestone | Target Window | Deliverable | MedLens Implementation | Status |
|:---|:---:|:---|:---|:---:|
| **Week 1** | 17 Nov – 21 Nov | **Structured AI Outputs** | `response_mime_type="application/json"` + strict Pydantic parsing | Verified & Live |
| **Week 2** | 24 Nov – 28 Nov | **Streaming Responses** | Server-Sent Events (`POST /api/v1/personalize/chat/stream`) + typing indicator | Verified & Live |
| **Week 3** | 1 Dec – 5 Dec | **Function Calling / Tool Use** | Gemini Autonomous Tool Calling (`POST /api/v1/personalize/agent/query`) querying database tools | Verified & Live |
| **Week 4** | 8 Dec – 12 Dec | **RAG Vector Retrieval** | In-Memory Cosine Vector Store (<2MB RAM) + Dual-Mode Embeddings (`POST /api/v1/personalize/rag/query`) + Source Citation Grounding | Verified & Live |

## Live Demonstration Walkthrough

See [`docs/capstone_demo_script.md`](capstone_demo_script.md) for the complete evaluator script:

- **Scenario 1:** High-confidence scan of authentic Augmentin 625 Duo / Dolo 650 strip.
- **Scenario 2:** Blur rejection and honest uncertainty handling on unprinted foil.
- **Scenario 3:** Side-by-side comparison of Dolo 650 vs. Combiflam with duplicate therapy alert.
- **Scenario 4:** Verifying deep section-level citations to PubChem, DailyMed, and WHO EML.
