# CODE-REVIEW

**Marker:** CODE-REVIEW

- **Target:** `/home/debian/bip39lab`
- **Command / Base / Head:** `/code_review` · `origin/master`..`HEAD` (`7f2f20b`)
- **Scope baseline (`review_scope.py`):** 33 files, +764 / -710, `non_test_loc=1463`, `prose_only=false`, `skip_heavy_review=false`
- **Secrets scan (`check_secrets_diff.py`):** clean (`origin/master...HEAD`)
- **Comment audit (`check_comment_audit.py --diff origin/master...HEAD --strict`):** no history, dead-code, or unowned TODO findings
- **Comment ratio:** `1422 / 52660 = 0.03`
- **P0 count:** 0
- **Follow-ups:** 0
- **Findings accepted:** none
- **Findings rejected:** none
- **Smoke / tests run:** `.venv/bin/python -m pytest -q` → 273 passed, 1 skipped. `npx playwright test e2e/site-chrome.spec.ts e2e/w6a-normalize.spec.ts e2e/multisig.spec.ts e2e/shamir.spec.ts e2e/slip39.spec.ts` → 37 passed. `e2e/lab-strip.spec.ts -g "S171"` → 1 passed. Live forensic Playwright check on `https://bip39.catalyxt.xyz` → 0 CSP errors, 0 horizontal overflow, Light Mode persistence verified.

## Standards

- CSP `style-src 'self'` is respected everywhere via CSS utility classes in `web/css/app.css` and `data-*` + CSSOM `.style.*` in `web/v2/js/v2-app.js` (zero inline `style="..."` attributes).
- No secret retention, no `eval`, no network calls from offline pages (`connect-src 'none'` preserved).
- `help-ui.js` preserves `../js/`, `lab-strip.js`, `/v2` path logic and guards `loadLabStrip()` against double-loading.

## Spec

- AC-1 through AC-5 verified against `2026-12-13-forensic-design-remediation.md`.

## Correction checks

- none (no accepted findings)

✅ CODE-REVIEW DONE  p0=0  follow_ups=0
