# Plan: Forensic design remediation

## Approach

Remediate all 5 forensic design audit tracks without altering cryptographic derivation, BIP-39 wordlists, or V2's dual-version stamp (`0.17.140-v2`).

## Architecture

- **CSP & Styling:** Replace all inline `style="..."` attributes with CSS utility classes in `web/css/app.css` and `data-*` + CSSOM `.style.*` in `web/v2/js/v2-app.js`.
- **Shared Chrome:** Consolidate `initTheme()`, `applyTheme()`, and `updateAirgapChip()` in `web/js/help-ui.js` across all 6 HTML shells.

## Implementation sequence

1. **CSP & Lab UX:** Eliminate inline `style="..."` attributes across v1 HTML/JS and V2 JS; scope `#firstRunMotion` to `#panel-lab` with dismiss/auto-hide, move `#tableScroll` into `#card-addresses`, and fix `.action-hover` / `.help-tip-btn` behavior in `web/js/help-ui.js`.
2. **Navigation, Theme & Contrast:** Compact desktop/mobile nav, wrap `.compare-table` in `.table-scroll`, add `Odd recoveries` filter in V2 + `V2 tracks →` topbar bridge, fix WCAG AA contrast on `.btn`/`.btn.danger`, unify `updateAirgapChip()`/`initTheme()`, theme Light Mode sidebar, and add `prefers-reduced-motion`.
3. **Routes & Hygiene:** Add 301s in `deploy/nginx-bip39.catalyxt.xyz.conf`, clean directory stubs + `sitemap.xml`, remove `mock-*.html`, add `favicon.svg`/`favicon.ico`, and fix `#cardPathPlay`/`#quizHourNext`/Substack copy.
