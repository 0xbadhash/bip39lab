# CODE-REVIEW

**Marker:** CODE-REVIEW
**Base:** `HEAD` (before this hotfix)
**Head:** working tree for the Comet ship-gate waiver

## Command

Review of the uncommitted diff: `scripts/web_e2e_contract.py`, `scripts/product_trait_contract.py`, `scripts/product_plugin.py`, `.agents/product_plugin.yaml`, `ROADMAP.md` Shaping, `tests/test_comet_ship_gate.py`, `PR_DRAFT.md`.

## Secrets scan

The diff adds a boolean plugin flag, stdlib YAML field parsing, and tests. No credentials, RPC passwords, mnemonics, or home-directory paths. `check_secrets_diff` runs at `/pr_review` on the committed range.

## Findings

No accepted P0.

- Rejected as a blocker: skipping the Comet doc could hide a missing Playwright scenario. The flag does not skip Playwright config, specs, S-ids, or smoke e2e. Default `comet_required` stays true. This repo sets false only because CEO t238u deleted the doc and said Comet is not a ship gate.
- Rejected as a blocker: isolation and secret-wall now accept Playwright titles alone when the doc is absent. `V2-S7` and `V2-S6` already exist. If the doc is restored, the gate goes back to the Comet∩Playwright intersection.
- Follow-up: a harness reinstall can overwrite `scripts/`. The plugin flag and `tests/test_comet_ship_gate.py` are the durable lock. Re-apply the script edits if a reinstall drops `comet_is_required`.

## Verdict

Approve. P0 count: 0. Follow-ups: 1.

## Tests

- Red: `tests/test_comet_ship_gate.py` — 3 failed, 1 passed (flag missing; missing-Comet violation).
- Green: same file — 4 passed.
- `scripts/check_web_e2e.py --root .` exit 0.
- `scripts/check_product_traits.py --root .` exit 0.
- `scripts/validate.py full` — 6/6 gates passed.
