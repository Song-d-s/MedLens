# Accessibility Statement for MedLens

MedLens is committed to making medication verification and pharmaceutical safety information accessible to everyone, including patients with low vision, color-vision deficiency, dyslexia, motor impairments, and screen-reader or audio-assisted needs.

---

## Accessibility Commitment & Standard

We target conformance with **[WCAG 2.1 Level AA](https://www.w3.org/TR/WCAG21/)** across all public and dashboard routes (`/`, `/login`, `/dashboard/scan`, `/dashboard/history`, `/dashboard/compare`, `/dashboard/profile`, and `/dashboard/results/[id]`).

Accessibility is treated as a release-blocking CI gate, not an afterthought.

---

## Built-In Accessibility Features

MedLens ships with a persistent **Accessibility & Voice Settings** toolbar ([`frontend/components/AccessibilityToolbar.tsx`](frontend/components/AccessibilityToolbar.tsx)), available from any page:

- **Keyboard Shortcut:** Press **`Alt + A`** to open or close the Accessibility & Voice dialog; **`Escape`** closes it, **`Tab` / `Shift + Tab`** traps focus inside the open modal, and focus automatically returns to the trigger button on close.
- **Text Size Scaling:** `Standard` (100%), `Large` (115%), and `X-Large` (130%) scaling persisted across sessions.
- **High-Contrast Visual Themes:** `Standard`, `High Light` (`high-contrast`), and `High Dark` (`dark-contrast`) semantic themes tested against WCAG 2.1 AA contrast ratios.
- **Dyslexia-Friendly Spacing:** Optional reading mode with increased letter/word spacing and accessible typography.
- **Reduced Motion:** Toggleable `Reduce Animations` preference that disables non-essential scroll reveals and motion transitions.
- **Multilingual Text-to-Speech (TTS):** Voice read-aloud for verified medication results with configurable speech rate and language support across **English**, **Hindi (`hi`)**, **Telugu (`te`)**, **Tamil (`ta`)**, and **Spanish (`es`)**, with graceful fallback notices when native OS voices are unavailable.
- **Touch Targets & Zoom:** Interactive controls enforce minimum `44 × 44 px` hit targets, and viewport metadata explicitly preserves pinch-to-zoom (no `user-scalable=no` or `maximum-scale=1`).

---

## Supported Environments & Automated Testing

MedLens is designed and verified with:

- **Browsers:** Modern Chromium (Chrome, Edge, Brave), Firefox, and Safari on desktop and mobile viewports.
- **Automated Verification in CI:** Every pull request runs `@axe-core/playwright` WCAG 2.1 AA audits (`wcag2a`, `wcag2aa`, `wcag21aa`) across public routes, dashboard routes, and `dark-contrast` mode via [`frontend/e2e/a11y-visual.spec.ts`](frontend/e2e/a11y-visual.spec.ts):

  ```bash
  cd frontend
  npm run test:e2e
  ```

---

## Known Limitations

Despite our efforts, the following limitations currently exist:

1. **Physical Blister Pack Photography:** Live camera capture and packaging OCR rely on visual alignment and sufficient diffuse lighting to pass the Laplacian blur check (σ² ≥ 100). Users who cannot photograph blister strips can use the **Manual Medicine Search Fallback** (`/api/v1/analyses/text`) on the scan page, which works fully via keyboard and screen reader without requiring camera input.
2. **Operating System TTS Voices:** Vernacular audio playback depends on voices installed by the user's browser or OS (`window.speechSynthesis`). When a native regional voice (e.g., Telugu or Tamil) is missing on a device, the toolbar displays a notice and falls back to transliterated pronunciation where supported.
3. **Exported PDF Reports:** Generated PDF medication summaries prioritize visual layout for printing; screen-reader users may prefer viewing the structured HTML results view directly in the browser.

---

## Reporting Accessibility Barriers

If you encounter an accessibility barrier, missing ARIA label, keyboard trap, contrast issue, or assistive-technology incompatibility:

- **Open an Issue:** Submit a report via our [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.yml) and select **Accessibility (WCAG / Keyboard / TTS)** as the affected area.
- **Direct Contact:** Email [udeepchowdary@gmail.com](mailto:udeepchowdary@gmail.com) with the subject `MedLens Accessibility Barrier` and include:
  - The page or route URL (e.g., `/dashboard/results/[id]`)
  - Browser, operating system, and assistive technology used (e.g., NVDA, VoiceOver, TalkBack, keyboard-only)
  - A description of the barrier and steps to reproduce

We aim to acknowledge accessibility reports within **3 business days** and prioritize fixes that block core medication verification workflows.
