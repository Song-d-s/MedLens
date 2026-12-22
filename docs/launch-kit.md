# MedLens Launch & Growth Kit

Ready-to-post drafts and action items based on the GitScore 12-tactic growth playbook.

---

## 1. Hacker News (`Show HN`)

**Title:**
> Show HN: MedLens – Open-source medicine strip OCR that avoids LLM hallucination

**Body:**
> I built MedLens because general-purpose LLMs routinely hallucinate chemical salts and dosages when reading curved, shiny medicine blister foils.
>
> Instead of sending the image straight to an LLM, MedLens runs a verification-first pipeline:
> 1. OpenCV preprocessing with a Laplacian blur gate (rejects unreadable photos instead of guessing)
> 2. Tesseract-OCR (optional PaddleOCR) + rule-based extraction for ingredients, strengths, batch/expiry, and Schedule H/H1
> 3. Canonical INN normalization across brand names and regional pharmacopeia aliases (e.g. Dolo 650 / Paracetamol IP / Acetaminophen USP)
> 4. Side-by-side comparison that catches duplicate active ingredients (e.g. Dolo 650 + Combiflam = 975 mg Paracetamol)
> 5. Section-level citations linking directly to PubChem, DailyMed (FDA SPL), WHO EML, and IPC/CDSCO
>
> You can try it with no account or API key using the Guest Demo button: https://med-lens-drab.vercel.app
> Source (MIT, FastAPI + Next.js 16 + PostgreSQL): https://github.com/UdeepChowdary/MedLens
>
> Would love feedback on the OCR pipeline, edge cases on reflective strips, and the verification-state UX!

---

## 2. Reddit Posts

### `r/opensource` / `r/FastAPI` / `r/nextjs`
**Title:** I built an open-source medicine strip scanner (FastAPI + Next.js 16 + OpenCV/Tesseract) that catches duplicate active ingredients without LLM hallucination

### `r/india` / `r/developersIndia`
**Title:** I built a free, open-source tool to scan Indian medicine strips (Dolo 650, Combiflam, Pan-D, Augmentin) and catch accidental double-dosing

*(Tailor the body to the subreddit — lead with the real problem, link the no-signup live demo, and stick around to answer comments.)*

---

## 3. Technical Blog Post Outline (Dev.to / Hashnode)

**Title:** *Why I Stopped Asking LLMs to Read Medicine Strips (and Built a Deterministic OCR Pipeline Instead)*

1. **The problem:** Show a real failure case where a generic LLM confuses a trade name with an active salt or guesses a strength on a blurry foil.
2. **The architecture:** OpenCV Laplacian blur gate (`σ² ≥ 100`) → Tesseract-OCR (`OMP_THREAD_LIMIT=1` + downscale retry for 512 MB containers) → deterministic INN salt graph → section-level provenance.
3. **Honest negative proof:** Why `UNABLE_TO_VERIFY` and `NEEDS_CONFIRMATION` beat confident wrong answers in healthcare software.
4. **Making it fast on free-tier hosting:** Mention `DEFER_STARTUP_INIT`, `pg_trgm` trigram indexing, and slim Docker images.
5. **Link naturally** to the live demo and GitHub repo.

---

## 4. "Awesome" List PR Blurbs

Use a concise one-line description matching each list's style:
- **awesome-fastapi / awesome-nextjs / awesome-healthcare:**
  > `[MedLens](https://github.com/UdeepChowdary/MedLens) - Verification-first medicine strip OCR and duplicate-therapy checker with deterministic INN normalization and FDA/PubChem provenance.`
- **awesome-ocr:**
  > `[MedLens](https://github.com/UdeepChowdary/MedLens) - OpenCV + Tesseract/PaddleOCR pipeline for curved pharmaceutical blister foils with blur gating and rule-based dosage extraction.`

---

## 5. Starter `good first issue` Ideas (to attract contributors)

1. **`docs: add contributing walkthrough for adding a new medicine packaging sample`** (`good first issue`, `documentation`)
2. **`dataset: add 5 annotated real blister foil samples (front + back)`** (`good first issue`, `help wanted`)
3. **`feat(a11y): add keyboard shortcut hints on scan & compare views`** (`good first issue`, `accessibility`)
4. **`feat(ui): add printable QR code link to exported PDF report`** (`good first issue`, `enhancement`)
5. **`chore(repo): move root PRD/HLD/LLD and presentation files into docs/`** (`good first issue`, `documentation`)

---

## 6. Custom GitHub Social Preview Image

In GitHub **Settings → General → Social preview**, upload a `1280×640` image (exported from `frontend/public/hero-showcase.webp` or a clean branded card) so links shared on X, Reddit, HN, and LinkedIn show a rich preview instead of the default avatar card.
