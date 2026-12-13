# PR Draft: Forensic UX, CSP, navigation, theme, and route remediation

**Spec:** .agents/specs/2026-12-13-forensic-design-remediation.md
**Door:** two-way
**Surface:** user-visible
**Feature flag:** not-applicable (static CSS/HTML/JS design remediation; instant rollback via git revert)

edit_guard: allow_test_edits

Rollback: `git revert HEAD` restores the prior HTML/CSS/JS and prototype files with zero data migration.

## What Problem This Solves

A forensic audit of `https://bip39.catalyxt.xyz` (v1 rooms + `/v2/`) uncovered strict CSP `style-src 'self'` violations (118+ inline `style=` attributes), `#firstRunMotion` leaking across tabs/levels, `#tableScroll` detached from `#card-addresses`, `.action-hover` tooltips staying parked over generated words, clipped desktop nav, mobile horizontal overflow on Shamir/SLIP-39, missing `Odd recoveries` filter in V2, WCAG AA contrast failures on primary/danger buttons, inverted `Browser online` status colors, broken `/multisig/` directory stubs, exposed `mock-*.html` files, missing `/favicon.ico`, and stale copy in `#cardPathPlay` and `#quizHourNext`.

## Why This Change Was Made

To bring the live site into full CSP compliance, WCAG AA contrast, responsive mobile/desktop layout, and consistent Catalyxt Design System semantics without altering any cryptographic derivation or V2 track logic.

## User Impact

- 0 CSP console errors across all v1 and V2 pages.
- Clean above-the-fold Lab UX, unified Light Mode across all 6 pages, AA-compliant buttons, and mobile-safe tables.
- Working `Odd recoveries` filter in V2, `V2 tracks →` topbar bridge on v1, and `/favicon.ico` + clean directory redirects.

## Evidence pack

| Item | Result |
|------|--------|
| pytest | `.venv/bin/python -m pytest -q` → 273 passed, 1 skipped |
| validate | `.venv/bin/python scripts/validate.py full` → 9/9 gates passed |
| product_smoke | `.venv/bin/python scripts/product_smoke.py --root .` → 2/2 smoke steps passed |
| check_web_e2e | `.venv/bin/python scripts/check_web_e2e.py --root .` → exit 0 |
| hard_gates | `.venv/bin/python scripts/hard_gates.py --diff origin/master...HEAD` → clean |

## Evidence

- `npx playwright test e2e/site-chrome.spec.ts e2e/w6a-normalize.spec.ts e2e/multisig.spec.ts e2e/shamir.spec.ts e2e/slip39.spec.ts` → 37 passed.
- `npx playwright test e2e/lab-strip.spec.ts -g "S171"` → 1 passed.
- Live forensic Playwright check on `https://bip39.catalyxt.xyz` → 0 CSP errors, 0 horizontal overflow on desktop & mobile, 0 clipped nav items, Light Mode persistence verified.

## Red-proof

```text
red_cmd: curl -s -o /dev/null -w "%{http_code}" https://bip39.catalyxt.xyz/favicon.ico # returned 404 before fix
green_cmd: .venv/bin/python -m pytest -q && npx playwright test e2e/site-chrome.spec.ts e2e/w6a-normalize.spec.ts
repro_cmd: node -e "/* Playwright live CSP/overflow/theme check */"
```

## Traceability

| AC | Test / smoke |
|----|--------------|
| AC-1 (0 CSP `style-src 'self'` errors) | Live Playwright forensic check (`cspErrors: 0` across all 6 pages + V2) |
| AC-2 (Lab `#firstRunMotion`, `#tableScroll`, `.action-hover`) | `e2e/lab-strip.spec.ts` (`S171`) + live Playwright check |
| AC-3 (Nav, mobile overflow, V2 `Odd recoveries` + bridge) | `e2e/site-chrome.spec.ts` (`S36`–`S40b`) + `e2e/shamir.spec.ts` + `e2e/slip39.spec.ts` |
| AC-4 (AA contrast, Light Mode, airgap chip, reduced motion) | `e2e/w6a-normalize.spec.ts` (`S184`–`S187`) + live Playwright check |
| AC-5 (Routes, mocks removed, favicon, copy) | `scripts/check_web_e2e.py --root .` + `scripts/product_smoke.py --root .` |

## Threat notes

**Tags:** xss, csp, privacy

- `csp`: Eliminating inline `style="..."` attributes enforces `style-src 'self'` without `'unsafe-inline'`.
- `xss`: No `innerHTML` with unescaped user input; dynamic styles in `v2-app.js` use `data-*` attributes applied via CSSOM.
- `privacy`: `connect-src 'none'` on offline pages (`/`, `/multisig.html`, `/shamir.html`, `/slip39.html`) remains unchanged; `Browser online` now shows `chip-warn` (caution) instead of `chip-ok` (green).

## Things that look bad but are actually fine

1. `web/v2/VERSION` stays `0.17.140-v2` while root `VERSION` bumps to `0.16.93` — intentional dual-stamp contract tested by `tests/test_qa_v2_hardening.py`.
2. `e2e/lab-strip.spec.ts` (`S171`) and `e2e/learn.spec.ts` (`S88`) were updated because `#tableScroll` moved into `#card-addresses` and `#quizHourNext` was corrected from 7/8 to 5/6 steps.
3. `deploy/nginx-bip39.catalyxt.xyz.conf` adds 301s for `/multisig/`, `/shamir/`, `/network/`; live `/etc/nginx` sync is an optional `sudo` step for the host operator, and meta-refresh stubs handle those paths in the meantime.

## Merge Danger

**Door:** two-way
**Blast Radius:** web
**Surface:** user-visible
**Feature flag:** not-applicable (static CSS/HTML/JS design remediation; instant rollback via git revert)
