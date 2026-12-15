# Spec: v3-full-parity-upgrade

- **Door:** web
- **Surface:** /v3/
- **Feature flag:** none (parallel static route `/v3/`, zero breakage to `/` or `/v2/`)
- **Plan:** docs/plans/v3-full-parity-upgrade.md
- **Tickets:** docs/tickets/v3-full-parity-upgrade/
- **Reserved decisions:** Offline-first zero secret retention (RAM only; `localStorage` strictly non-secret progress/blueprint), strict `style-src 'self'` CSP, zero edits to `web/v2/` or classic 6-item `.nav`, Testnet (`tb1…`) default with 1-click Mainnet (`bc1…`) toggle, 36 UC IDs 1:1 with V2.
- **Delegated decisions:** Modular JS file split (`v3-workbench.js`), UI tokens in `web/v3/css/v3.css`, and unified `v0.18.0` release.

## Summary

Upgrade `/v3/` to 100% feature parity with V1 + V2 (all word counts `12/15/18/21/24`, Testnet/Mainnet toggle, all 4 script types, full 8-tab Workbench, Searchable Glossary, exact V2 topic parity for UC18/20/23/24/31/36, deep interactive simulators replacing all thin 2-button stubs, 3–4 realistic misconception options on all quizzes/bosses, 9-dimension Custody Blueprint, and 180s 3-Minute Drill).

## Grill-me

Q: Should V3 keep all 36 UC IDs 1:1 with V2 or merge them?
A: Keep all 36 UC IDs 1:1 with V2 (Option A) and upgrade every single one to a genuine interactive simulator with zero thin text-box stubs.

Q: What should the default network be in V3?
A: Default to Testnet (`tb1…`) like V2 for practice safety, with a 1-click toggle to Mainnet (`bc1…`) in both the Telemetry HUD and Workbench.

Q: Which AI-slop patterns are removed?
A: Removed fake 2-button text-box stubs, honor-system self-check checkboxes, repetitive V2 gate modals, 2-option joke quizzes, thin 3-dropdown Blueprint, and text-only Bosses.
