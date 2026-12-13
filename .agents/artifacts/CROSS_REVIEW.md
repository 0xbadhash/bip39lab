# CROSS-REVIEW

**Marker:** CROSS-REVIEW

- **Target:** `/home/debian/bip39lab` (`origin/master`..`HEAD`)
- **Blockers:** 0
- **Majors:** 0
- **Nits:** 0

## Four Lenses

- **Security Guru:** None. Strict `style-src 'self'` CSP now holds with 0 violations across all v1 and V2 pages. `connect-src 'none'` on offline rooms (`/`, `/multisig.html`, `/shamir.html`, `/slip39.html`) is untouched. Prototype `mock-*.html` files removed from prod webroot.
- **Maintainability Expert:** None. Shared `initTheme()`, `applyTheme()`, and `updateAirgapChip()` live once in `web/js/help-ui.js` rather than duplicated per page.
- **Domain Specialist:** None. `Browser online` is now `chip-warn` (amber caution) and `Browser offline` is `chip-ok` (green), matching air-gap-recommended custody semantics; `#cardPathPlay` defaults consistently to BIP86 Taproot.
- **Process Lens:** Clean single-branch remediation following forensic audit; 2 stale E2E assertions (`S171`, `S88`) updated to match the fixed layout/copy.

### Obsolete / cleanup (scoped)

| File | Tier | Confidence | Evidence |
|------|------|------------|----------|
| `web/mock-all.html` | Tier A (deleted) | 1.0 | Prototype mock removed from prod webroot |
| `web/mock-concepts.html` | Tier A (deleted) | 1.0 | Prototype mock removed from prod webroot |
| `web/mock-full-flow.html` | Tier A (deleted) | 1.0 | Prototype mock removed from prod webroot |
| `web/compare-paint.html` | Tier A (deleted) | 1.0 | Prototype mock removed from prod webroot |
| `web/v2/uc1-concept-strip-preview.html` | Tier A (deleted) | 1.0 | Prototype mock removed from prod webroot |

## Things that look bad but are actually fine (§9)

1. `web/v2/VERSION` stays `0.17.140-v2` (and V2 assets keep `?v=0.17.140-v2`) while root `VERSION` bumps to `0.16.93` — intentional dual-stamp contract tested by `tests/test_qa_v2_hardening.py`.
2. `e2e/lab-strip.spec.ts` (`S171`) and `e2e/learn.spec.ts` (`S88`) were updated because `#tableScroll` moved into `#card-addresses` and `#quizHourNext` was corrected from 7/8 to 5/6 steps.
3. `deploy/nginx-bip39.catalyxt.xyz.conf` adds 301s for `/multisig/`, `/shamir/`, `/network/`; live `/etc/nginx` sync is an optional `sudo` step for the host operator, and meta-refresh stubs handle those paths in the meantime.

✅ CROSS-REVIEW DONE  blockers=0  tier_a_deleted=5
