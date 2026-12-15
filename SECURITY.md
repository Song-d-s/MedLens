# Security Policy

## Supported Versions

Security updates and patches are applied to the active `main` branch and live production deployments (`frontend/` on Vercel and `backend/` on Render):

| Branch / Version | Supported |
| :--- | :---: |
| `main` (latest) | ✅ Yes |
| Older commits / unmerged feature branches | ❌ No |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues, pull requests, or discussions.**

Instead, please report them privately using **GitHub Private Vulnerability Reporting**:

👉 **[Report a vulnerability via GitHub Security Advisories](https://github.com/UdeepChowdary/MedLens/security/advisories/new)**

### What to Include

To help us reproduce and triage the issue quickly, please include:

- A clear description of the vulnerability and its potential impact
- Affected component(s) (e.g., `backend/app/api/v1/`, `frontend/`, OCR upload pipeline, auth/session handling, Dockerfiles)
- Step-by-step reproduction instructions or a minimal proof of concept
- Any suggested remediation or patch if you have one

### Response Expectations

- **Acknowledgment:** Within **72 hours** of submission.
- **Triage & Assessment:** Within **7 days**, including severity evaluation and remediation plan.
- **Disclosure:** We follow coordinated vulnerability disclosure and ask that you allow reasonable time for a fix to be released before public disclosure.

---

## Security & Privacy Architecture Notes

When evaluating MedLens for security issues, note these intentional design boundaries:

- **No Persistent Server Storage of BYOK Keys:** User-supplied Gemini API keys (`gemini_api_key`) are stored only in browser `sessionStorage` on the client and forwarded per request over HTTPS — never persisted in server databases or logs.
- **Session & Identity Scoping:** Scan history and feedback records are strictly scoped to the caller's `X-Session-ID` or verified Firebase UID (`POST /api/v1/auth/revoke` and `DELETE /api/v1/account/data` support token revocation and data purge).
- **Upload & DoS Protections:** Image uploads enforce size guards (15 MB) and OpenCV decompression-bomb pixel caps (25 MP).
- **Non-Root Containers:** Production Docker images (`backend/Dockerfile` and `frontend/Dockerfile`) run as non-root users (`medlens` UID `1001` on backend, non-root Node user on frontend).

---

## Out of Scope

- Automated scanner noise (e.g., missing headers on third-party hosting pages not controlled by this repo)
- Self-XSS or vulnerabilities requiring physical access to an unlocked user device
- General clinical/medical accuracy disputes without a security exploit (please open a standard [Bug Report](.github/ISSUE_TEMPLATE/bug_report.yml) instead)
