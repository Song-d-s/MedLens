## Summary

<!-- Briefly describe what this pull request changes and why. -->

## Related Issue(s)

<!-- Link related issues, e.g., Closes #123 -->

## Type of Change

- [ ] Bug fix (non-breaking change addressing an issue)
- [ ] New feature (non-breaking change adding functionality)
- [ ] Clinical dataset / monograph update
- [ ] Accessibility improvement (WCAG 2.1 AA / keyboard / TTS)
- [ ] Documentation / CI / infrastructure update
- [ ] Breaking change (explain migration impact below)

## Clinical Safety & Engineering Checklist

- [ ] **Zero-Mock Policy:** No synthetic or mock fallbacks introduced in production or evaluation paths.
- [ ] **Deterministic & Grounded:** Dosage/salt changes preserve deterministic INN normalization and section-level provenance (PubChem, DailyMed, WHO EML, or IPC/CDSCO).
- [ ] **No Secrets or PHI:** No API keys, `.env` files, or real patient data committed.
- [ ] **Database Migrations (if schema changed):** Added Alembic migration and verified zero drift (`alembic upgrade head && alembic check`).

## Verification & Tests Run

Check all local gates you ran after your final edit:

- [ ] Backend hermetic suite (`cd backend && python -m pytest tests/ -m "not ocr_real and not postgres" -q`)
- [ ] Backend real OCR gate (`cd backend && python -m pytest tests/test_ocr_real_eval.py -m ocr_real -v`) — *if OCR/extraction changed*
- [ ] Frontend tests & lint (`cd frontend && npm test && npm run lint`)
- [ ] Frontend production build (`cd frontend && npm run build`)
- [ ] Playwright E2E + Axe WCAG 2.1 AA (`cd frontend && npm run test:e2e`) — *if UI/routing changed*
