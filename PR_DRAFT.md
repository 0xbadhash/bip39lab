# PR: BIP39 Lab V3 — Bitcoin Custody Flight Simulator (`v0.17.0`)

- **Spec:** .agents/specs/2026-12-15-v3-custody-simulator.md
- **Plan:** docs/plans/v3-custody-simulator.md
- **Tickets:** docs/tickets/v3-custody-simulator/
- **green_cmd:** .venv/bin/pytest -q

## Summary

- Built `/v3/` (`web/v3/`) as a modular, zero-ceremony Bitcoin Custody Flight Simulator covering all 36 use cases (including UC9) across 8 Worlds, 8 multi-turn Boss Incidents, 5 Goal Playlists, Split-Stage Workspace + Live Vault Telemetry HUD, `Cmd+K` Quick Jump, Visual Skill Tree, non-secret Custody Blueprint, and 3-Minute Custody Drill.
- Added spec-compliant BIP-85 BIP-39 child derivation (`deriveBip85Bip39Child`) to `web/js/build-entry.mjs` and rebuilt `web/js/bip39lab.bundle.js`.
- Preserved `/` classic rooms and frozen `/v2/` with zero regressions.
