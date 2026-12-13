# Spec: Forensic design, CSP, navigation, theme, and route remediation

**Door:** two-way
**Surface:** user-visible
**Feature flag:** not-applicable (static CSS/HTML/JS design remediation; instant rollback via git revert)

## Problem

A forensic audit of `https://bip39.catalyxt.xyz` (v1 rooms + `/v2/`) identified 5 categories of design and technical defects:
1. Strict CSP (`style-src 'self'`) blocked 118+ inline `style="..."` attributes across v1 and V2, breaking layout spacing, meters, and `#balGateHint` warning color.
2. `#firstRunMotion` leaked onto Tools/Glossary and Beginner+ faces, `#tableScroll` was detached from `#card-addresses`, and `.action-hover` tooltips stayed parked over generated words after clicking.
3. Desktop sidebar clipped `Tools`/`Glossary` at `1440×900`, mobile sidebar consumed the first viewport, `.compare-table` overflowed on `390px` mobile, V2 lacked the `Odd recoveries` filter pill, and v1 had no link to `/v2/`.
4. Primary `.btn` (`#3d8bfd`) and `.btn.danger` (`#e2483d`) failed WCAG AA 4.5:1 contrast, Light Mode left the sidebar dark and was missing on subpages/V2, and `Browser online` was inverted (`chip-ok` green).
5. `/multisig/`, `/shamir/`, `/network/` served broken `.app` stubs, 5 prototype `mock-*.html` files were exposed in prod, `/favicon.ico` 404ed, and `#cardPathPlay` / `#quizHourNext` / Substack links had stale copy.

## Goals & Acceptance Criteria

- **AC-1 (CSP):** 0 `style-src 'self'` CSP errors across `/`, `/multisig.html`, `/shamir.html`, `/slip39.html`, `/network.html`, `/v2/`, and V2 interactive tracks.
- **AC-2 (Lab UX):** `#firstRunMotion` scoped to `#panel-lab`, dismissible, and auto-hidden on Generate/Derive or non-Starter levels; `#tableScroll` lives inside `#card-addresses`; `.action-hover` tooltips dismiss on button click.
- **AC-3 (Nav & Mobile):** 0 clipped nav items at `1440×900`; 0 horizontal overflow (`overflowX === 0`) at `1440×900` and `390×844` across all 6 pages; V2 `Odd recoveries` filter pill present; `V2 tracks →` bridge link in v1 topbar.
- **AC-4 (Theme & Contrast):** WCAG AA ≥ 4.5:1 on primary `.btn`, `.btn.danger`, and active `.nav-step`; Light Mode persists across all 6 pages with light sidebar; `Browser online` uses `chip-warn` uniformly; `prefers-reduced-motion` supported.
- **AC-5 (Routes & Hygiene):** `/multisig/`, `/shamir/`, `/network/` redirect cleanly (nginx 301 + meta-refresh); prototype mocks removed; `/favicon.ico` and `/favicon.svg` return 200; `#cardPathPlay` BIP86 default, `#quizHourNext` 5/6 steps, and canonical Substack URL fixed.

## Non-goals

- No changes to cryptographic derivation, BIP-39 wordlists, or V2 track content/version (`0.17.140-v2`).

## Grill-me

- **Q:** Which remediation tracks are in scope? **A:** All 5 tracks from the forensic audit (`do 1-5`: CSP inline styles, Lab UX, nav/mobile/V2 filters, theme/contrast/airgap, routes/mocks/favicon/copy).
- **Q:** Should V2's version stamp (`0.17.140-v2`) or crypto logic change? **A:** No; V2's dual-stamp and all cryptographic derivation stay untouched.
- **Q:** How are `/multisig/`, `/shamir/`, `/network/` handled without root nginx reload? **A:** Clean meta-refresh stubs in `web/` plus 301 rules in `deploy/nginx-bip39.catalyxt.xyz.conf` for optional host sync.

## Verification

- `.venv/bin/python -m pytest -q`
- `npx playwright test e2e/site-chrome.spec.ts e2e/w6a-normalize.spec.ts e2e/multisig.spec.ts e2e/shamir.spec.ts e2e/slip39.spec.ts`
- `.venv/bin/python scripts/product_smoke.py --root .`
- `.venv/bin/python scripts/check_web_e2e.py --root .`
