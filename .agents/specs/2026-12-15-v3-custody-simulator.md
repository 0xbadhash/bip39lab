# Spec: v3-custody-simulator

- **Door:** web
- **Surface:** /v3/
- **Feature flag:** none (parallel static route `/v3/`, zero breakage to `/` or `/v2/`)
- **Plan:** docs/plans/v3-custody-simulator.md
- **Tickets:** docs/tickets/v3-custody-simulator/
- **Reserved decisions:** Offline-first zero secret retention (RAM only; `localStorage` strictly non-secret progress/blueprint), strict `style-src 'self'` CSP, zero edits to `web/v2/` or classic 6-item `.nav`.
- **Delegated decisions:** Modular JS file split under `web/v3/js/`, UI layout tokens in `web/v3/css/v3.css`, and unified `v0.17.0` release cadence.

## Summary

Build `/v3/` — a playable, modular **Bitcoin Custody Flight Simulator** covering all **36 use cases** across **8 Worlds**, **8 playable Boss Incidents**, **5 Goal Playlists**, a **Split-Stage Workspace + Live Vault Telemetry HUD**, **Cmd+K Quick Jump**, **Visual Skill Tree**, auto-built non-secret **My Custody Blueprint**, and **3-Minute Custody Drill**, plus spec-compliant **BIP-85 BIP-39 child derivation** in `web/js/bip39lab.bundle.js`.

## Grill-me

Q: Why build `/v3/` in parallel instead of mutating `/v2/`?
A: `web/v2/` is pinned by ~30 Python contract tests (`tests/test_ac_v2_*.py`, `tests/test_qa_v2_hardening.py`) and 1,871 lines of `e2e/v2.spec.ts` assertions. Parallel `/v3/` delivers zero-ceremony onboarding and playable simulators without breaking any V1/V2 contract.

Q: How is secret safety enforced with persistent progress?
A: Mnemonics, entropy, passphrases, xprvs, and derived addresses live strictly in RAM (`v3-state.js`). `localStorage` (`bip39lab.v3.progress.v1`) uses a strict schema sanitizer allowing only non-secret fields (`completedUcs`, `completedBosses`, `playlist`, `blueprint`, `drillBest`).

Q: Should Phases 1–4 ship together or per-phase?
A: Ship Phases 1–4 together in one unified Full Ship FSM (`v0.17.0`) with 4 tracked phase tickets under `docs/tickets/v3-custody-simulator/`.
