# BEHAVIOR-REPORT

**Marker:** BEHAVIOR-REPORT
**Contract:** .agents/artifacts/BEHAVIOR_CONTRACT.md
**Target:** Live `https://bip39.catalyxt.xyz` + `scripts/product_smoke.py` + `scripts/check_web_e2e.py`

## Results

| Clause | Status | Evidence |
|--------|--------|----------|
| 1 CSP clean across all 6 pages + V2 | pass | Playwright live check: `cspErrors: 0` on `/`, `/multisig.html`, `/shamir.html`, `/slip39.html`, `/network.html`, `/v2/`, `v2Csp: 0`. |
| 2 Lab UX (`#firstRunMotion`, `#tableScroll`, `#overlayDerive`) | pass | `firstRunHidden: true`, `tableInAddrCard: true`, `overlayDeriveVisible: false` after `#btnGenerate` + `#btnDerive`. |
| 3 Desktop nav + mobile overflow + V2 `Odd recoveries` | pass | `clippedNav: []`, `overflowX: 0` on desktop (`1440×900`) and mobile (`390×844`) across all 6 pages; `oddCards: 4`. |
| 4 Light Mode persistence + favicon + mock cleanup | pass | `msTheme: "light"`, `v2Theme: "light"`, `/favicon.ico` 200, `/mock-all.html` 404; `product_smoke.py` & `check_web_e2e.py` exit 0. |

## Summary

- pass: 4 · fail: 0 · blocked: 0
- NEXT_SKILL=/pr_review --validate
