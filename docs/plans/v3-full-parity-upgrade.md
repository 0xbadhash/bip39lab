# Plan: BIP39 Lab `/v3/` Full Parity & Deep Upgrade (`v0.18.0`)

## Approach

Upgrade `/v3/` to full V1 + V2 feature parity without touching `/` or `/v2/`, adding a full 8-tab Workbench, Searchable Glossary, `12/15/18/21/24` word counts, Testnet default, and deep interactive simulators for all 36 UCs and 8 Bosses.

## Architecture

- `web/v3/js/v3-state.js`: RAM-only vault (`12..24` words, `test`/`main`, `account`, `change`, `index`, `count`, `addrType`, `hidePrivate`), `unknownWords()`, `estimatePassphraseBits()`, and 9-field non-secret `localStorage` Blueprint.
- `web/v3/js/v3-workbench.js`: 8-tab Workbench (Derive & Backup, Entropy Pad, Passphrase A/B, Watch-Only & Descriptors, PSBT Inspector, Multisig M-of-N, Shamir GF(256) + SLIP-39, Opt-In Network) + Searchable Glossary.
- `web/v3/js/v3-data.js`: Exact V2 topic parity (UC18/20/23/24/31/36), verified `web/v2/assets/*.svg` diagrams, and 3–4 realistic misconception options per quiz/boss.
- `web/v3/js/v3-sims-w1-4.js` & `v3-sims-w5-8.js`: Deep interactive simulators for all 36 UCs.
- `web/v3/js/v3-boss.js` & `v3-blueprint.js`: Live-artifact Bosses, 9-dimension Custody Blueprint, and 180s 3-Minute Drill.

## Implementation sequence

1. Upgrade `VERSION`, `index.html`, `css/v3.css`, `v3-state.js`, and build `v3-workbench.js` (Workbench + Glossary).
2. Upgrade `v3-data.js` (V2 parity + 3–4 option quizzes) and `v3-stage.js` (upgraded HUD + `Cmd+K`).
3. Upgrade `v3-sims-w1-4.js`, `v3-sims-w5-8.js`, `v3-boss.js`, `v3-blueprint.js`, `tests/test_v3_contract.py`, `e2e/v3.spec.ts`, and ship `v0.18.0`.
