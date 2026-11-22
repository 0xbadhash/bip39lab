# PR Draft — Comet is not a ship gate (CEO t238u)

**Spec waiver:** hotfix

edit_guard: allow_test_edits

## What Problem This Solves

`/pr_review` stayed blocked at 75 after the `--skip-hardcodes` hotfix. Hard gates require `docs/E2E_COMET_SCENARIOS.md`, which CEO t238u removed (`b65f451`: Comet is not a ship gate). The stdlib plugin parser also dropped `property_tests` and `comet_doc` because `.venv` has no PyYAML, so product traits failed closed even though Playwright already has isolation `V2-S7` and secret-wall `V2-S6`.

## Why This Change Was Made

Night-shift readiness is green, but a new product `/execute_dev` cannot reach an approved score while this gate still demands the deleted Comet doc. The product plugin now sets `web_e2e.comet_required: false`. Playwright config, specs, and S-ids stay mandatory. The default, when the flag is omitted, still fails closed.

## User Impact

Lab pages, mnemonics, and derivation do not change. Operators can pass ship hard gates without restoring the Comet scenario doc. A product that does not set the flag still needs that doc.

## Evidence

- Red: `tests/test_comet_ship_gate.py` — 3 failed, 1 passed. `comet_required` was missing. `validate_web_e2e` still reported missing Comet / S-id parity.
- Green: the same file — 4 passed.
- `.venv/bin/python scripts/check_web_e2e.py --root .` → exit 0 (warning only: Comet doc absent).
- `.venv/bin/python scripts/check_product_traits.py --root .` → exit 0 (Playwright S7 and S6).

## Red-proof

The new tests went red then green. Before the flag, the plugin had no `comet_required` and `validate_web_e2e` failed on the missing Comet doc. After the flag, `tests/test_comet_ship_gate.py` passes (4 tests). The live red command is not re-run here: the gate would execute it against the fixed tree and see exit 0.

green_cmd: `.venv/bin/python -m pytest tests/test_comet_ship_gate.py -q --tb=line`

## Traceability

| AC | Evidence |
|----|----------|
| Flag omitted still fails closed on a missing Comet doc | `tests/test_comet_ship_gate.py::test_comet_required_defaults_fail_closed` |
| `comet_required: false` allows a missing doc | `test_comet_required_false_allows_missing_doc` |
| This repo declares the flag and does not restore the doc | `test_repo_plugin_declares_comet_not_required` |
| Real tree: web e2e + traits pass; property_tests loads without PyYAML | `test_repo_ship_gates_pass_without_comet_doc` |

## Threat notes

- secrets: the flag does not skip hardcodes, secret scanning, or Playwright secret-wall `V2-S6`. It only stops requiring a deleted scenario doc. No mnemonic, seed, or RPC secret is added.
- injection: `comet_required` is a boolean in the plugin. It is not interpolated into a shell command. Playwright specs stay on disk and still run in smoke.

## Evidence pack

- pytest: `tests/test_comet_ship_gate.py` 4 passed
- gates: `check_web_e2e.py` exit 0; `check_product_traits.py` exit 0
- hard_gates: Comet file stays absent; Playwright S-ids remain the ship evidence

## Things that look bad but are actually fine

1. `check_web_e2e.py` prints a warning that the Comet doc is absent. That is the CEO drop, not a missed file.
2. Isolation and secret-wall evidence are Playwright titles `V2-S7` and `V2-S6`. They are not a second copy of the deleted doc.
3. The stdlib plugin parser still reads only the first `property_tests` block. This change leaves a single block so that parser and PyYAML agree.

## Cross-review

**Marker:** CROSS-REVIEW
Blockers: 0. Majors: 0. Nits: 0. Tier A obsolete: 0.

Security: none. The flag is a boolean. Playwright and the hardcode scan stay on.

Maintainability: none. One helper plus stdlib parser fields. Tests lock the default and this repo.

Domain: none. No mnemonic, wordlist, derivation, or balance change.

### Obsolete / cleanup (scoped)

| Item | Conf | Verdict | Evidence |
|------|------|---------|----------|
| Tier A | — | none | No tracked secret or debug page in the diff |
| Tier B | — | none | `comet_is_required` is not a second gate tool |
| Comet doc | 0.2 | keep absent | CEO t238u deleted it; this diff does not restore it |

Out of scope for a whole-repo cruft pass — run `/sweep`.

## Shaping note

The next product feature is a decision. The first roadmap `[OPEN]` row (V2 Sovereign UC stamp) is already in the tree. Teach-A/B/C and the Knots IBD scan need a human pick. This hotfix does not choose one.
