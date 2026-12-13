# Spec: Forensic design, CSP, navigation, theme, and route remediation

**Door:** two-way
**Surface:** user-visible
**Feature flag:** not-applicable (static CSS/HTML/JS design remediation; instant rollback via git revert)
**Reserved decisions:** Host `/etc/nginx` reload (`sudo`).
**Delegated decisions:** CSS utility classes, DOM placement, theme/airgap JS unification, and E2E selector alignment.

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

**Status:** spike-skipped
**Reason:** Direct remediation of completed forensic audit; all 5 tracks explicitly approved by user (`do 1-5`).

## Verification

- `.venv/bin/python -m pytest -q`
- `npx playwright test e2e/site-chrome.spec.ts e2e/w6a-normalize.spec.ts e2e/multisig.spec.ts e2e/shamir.spec.ts e2e/slip39.spec.ts`
- `.venv/bin/python scripts/product_smoke.py --root .`
- `.venv/bin/python scripts/check_web_e2e.py --root .`
