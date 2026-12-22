# Changelog

All notable changes to **MedLens** are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Rewrote `README.md` for faster onboarding with live demo CTA, `docker compose up` quick start, showcase visual, and clean relative links.
- Moved Kalvium academic rubric and weekly milestone mapping to [`docs/kalvium.md`](docs/kalvium.md).
- Added `CHANGELOG.md` and [`docs/launch-kit.md`](docs/launch-kit.md).

## [1.2.0] - 2026-12-15

### Added
- **1-Click Guest Demo Login:** Isolated Firebase Anonymous Auth (`signInAnonymously`) via **Continue as Guest (Demo)** on `/login` so testers can try MedLens without creating an account.
- **Community Standards:** Added `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, `ACCESSIBILITY.md`, GitHub issue forms, and pull request template.

### Fixed
- **Non-Blocking Session & Firestore Sync:** Moved cloud profile hydration off the auth-loading critical path and added a 4s timeout fallback to `localStorage`, preventing `/dashboard` from stalling on `"Verifying session..."`.

## [1.1.1] - 2026-12-04

### Added
- **Direct PDF Report Download:** Client-side PDF generation via `jsPDF` (`Download PDF`), exporting a structured `medlens-<medicine>-report.pdf` summary.
- **Simplified Patient-Friendly Safety Labels:** Added `clinicalSimplifier.ts` to strip raw FDA section numbers, IUPAC chemical strings, MedWatch boilerplate, and duplicate warnings by default (with an optional **Show Full Technical Label** toggle).
- **Inline Gemini BYOK Prompt:** Added a **Standard Monograph Mode** status banner and session-only **`+ Add Gemini Key`** control inside **Ask About This Medicine**.

### Fixed
- Loaded Google Fonts via stylesheet link in Docker to avoid Turbopack Alpine build errors.

## [1.1.0] - 2026-12-04

### Added
- **Scalable Medicine Catalog (`10k–250k+` ready):** Added PostgreSQL `pg_trgm` GIN trigram indexing on `products.brand_name` (Alembic migration `006`), bounded RAG product indexing (`Product.is_curated`), indexed clinical agent candidate lookup, and offline bulk CSV importer (`backend/scripts/import_catalog.py`).
- **OCR Timeout Resilience:** Configured `OMP_THREAD_LIMIT=1` for Tesseract in CPU-throttled containers and added automatic `1024px` grayscale downscaled retry on timeout.

### Changed
- **Faster, Slimmer Render Backend:** Added `backend/requirements-prod.txt` for Docker and deferred startup initialization (`DEFER_STARTUP_INIT`) so `/api/v1/health` responds immediately on cold start.

## [1.0.1] - 2026-12-04

### Changed
- Slimmed production Docker container and optimized FastAPI startup time for Render deployment.

## [1.0.0] - 2026-12-04

### Added
- Initial CI-verified release of MedLens: OpenCV preprocessing with Laplacian blur rejection, Tesseract/PaddleOCR extraction, canonical INN normalization, deterministic dual-product comparison with duplicate-therapy alerts, hybrid BM25 + vector RAG, SSE streaming consultation, Firebase/session auth with privacy purge, and Next.js 16 PWA frontend.

[Unreleased]: https://github.com/UdeepChowdary/MedLens/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/UdeepChowdary/MedLens/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/UdeepChowdary/MedLens/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/UdeepChowdary/MedLens/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/UdeepChowdary/MedLens/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/UdeepChowdary/MedLens/releases/tag/v1.0.0
