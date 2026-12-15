# Plan: BIP39 Lab `/v3/` Custody Flight Simulator

## Approach

Build `/v3/` as a modular, zero-ceremony, offline-first Bitcoin Custody Flight Simulator in `web/v3/` reusing the audited crypto bundles (`bip39lab.bundle.js`, `multisig.bundle.js`, `shamir-core.js`, `slip39.bundle.js`, `network.bundle.js`) while leaving `/` and `/v2/` untouched.

## Architecture

- `web/v3/index.html` + `web/v3/css/v3.css`: Strict `style-src 'self'` CSP, zero inline styles, Catalyxt DS Dark/Light theme, mobile-ready (`375x812`).
- `web/v3/js/v3-state.js`: RAM-only secret vault + strict non-secret `localStorage` progress/blueprint persistence.
- `web/v3/js/v3-data.js`: 8 Worlds, all 36 Use Cases (including UC9), 5 Goal Playlists, 8 Boss Incidents.
- `web/v3/js/v3-stage.js` + `v3-app.js`: Split-Stage Mission Workspace (`Play -> Break -> Aha -> Prove -> Next`), Live Vault Telemetry HUD, `Cmd+K` Quick Jump, Path Sibling Drawer, keyboard shortcuts.
- `web/v3/js/v3-sims-w1-4.js` & `v3-sims-w5-8.js`: 36 interactive "Break It First" simulators + real BIP-85 (`deriveBip85Bip39Child` in `build-entry.mjs`).
- `web/v3/js/v3-boss.js` & `v3-blueprint.js`: 8 multi-turn Boss Incidents, Visual Skill Tree, non-secret Custody Blueprint, and 3-Minute Custody Drill.

## Implementation sequence

1. **Phase 1:** Spec + BIP-85 bundle update + `/v3/` core shell, state, data, stage, `Cmd+K`, nginx `/v3/`, sitemap/llms, topbar link.
2. **Phase 2:** 17 playable simulators for Worlds 1–4 + Boss Incident engine & Bosses 1–4.
3. **Phase 3:** 19 playable simulators for Worlds 5–8 + Bosses 5–8.
4. **Phase 4:** Visual Skill Tree, Custody Blueprint, 3-Minute Drill, `tests/test_v3_contract.py`, `e2e/v3.spec.ts`, `.agents/product_plugin.yaml` registration, and Full Ship FSM (`v0.17.0`).
