# PR Draft: Note example vault labels in schema lint

**Spec waiver:** hotfix
**Door:** two-way
**Surface:** internal
**Feature flag:** not-applicable (vault schema lint only; no user-visible lab surface)

edit_guard: allow_test_edits

Rollback: restore `scripts/vault_schema_lint.py` from the parent commit. The four example folder names go back to registration errors. No data migration.

## What Problem This Solves

Night shift on 2026-12-05 failed `vault_schema_lint_sot` because `01-Projects/my-product/` has no fleet `product_plugin` row. That folder is the example plugin label (`product`, `my-product`, `example-api`, `example`). It holds a challenge note and must stay. The harness source of truth already notes those names. This product copy still reported `no product_plugin registration` and made `scripts/validate.py` fail the vault schema gate.

## Why This Change Was Made

Deleting the vault folder is out of bounds. Registering `my-product` in the fleet product list would point the runner at a repo that does not exist. The lint already special-cases `herm-config`. The same example ids that readiness refuses to treat as a fleet `product_id` are now notes. Their children still use the project allowlists, so an undeclared directory under a placeholder still fails.

## User Impact

No lab UI change. A local `validate.py` vault-schema run treats `01-Projects/my-product/` as a noted placeholder. Any other unregistered project folder still fails.

## Evidence pack

| Item | Result |
|------|--------|
| pytest | `.venv/bin/python -m pytest -q` → 272 passed, 1 skipped |
| validate | `python3 scripts/validate.py full` → 9/9 gates passed, including vault_schema_lint exit 0 |
| hard_gates | red_cmd exit 1, green_cmd pytest of the placeholder tests |

## Evidence

The new tests failed before the script sync (exit 1). `test_placeholder_my_product_is_noted_not_an_error` reproduced `ERROR  01-Projects/my-product/: no product_plugin registration`. `test_placeholder_rejects_an_undeclared_directory` saw that registration error and did not see `undeclared directory`. `test_placeholder_names_are_the_example_plugin_ids` raised `AttributeError` because `PLACEHOLDER_PROJECTS` was missing. After the sync, the same file passed, and the live vault lint exited 0 with zero warnings under `--strict-warn`.

```text
red_cmd: git grep -q test_placeholder_my_product_is_noted_not_an_error master -- tests/test_vault_schema_lint_placeholder.py
green_cmd: .venv/bin/python -m pytest -q tests/test_vault_schema_lint_placeholder.py tests/test_vault_schema_allows.py
repro_cmd: .venv/bin/python scripts/vault_schema_lint.py --vault /opt/second-brain/vault --report /tmp/schema-lint-bip39-green.md --strict-warn
```

## Red-proof

red_cmd: `git grep -q test_placeholder_my_product_is_noted_not_an_error master -- tests/test_vault_schema_lint_placeholder.py`
green_cmd: `.venv/bin/python -m pytest -q tests/test_vault_schema_lint_placeholder.py tests/test_vault_schema_allows.py`

## Traceability

| AC | Test / smoke |
|----|--------------|
| Example label `my-product` is a note, not a registration error | `tests/test_vault_schema_lint_placeholder.py::TestVaultSchemaPlaceholder::test_placeholder_my_product_is_noted_not_an_error` |
| Undeclared directory under a placeholder still fails | `tests/test_vault_schema_lint_placeholder.py::TestVaultSchemaPlaceholder::test_placeholder_rejects_an_undeclared_directory` |
| Placeholder names match the example plugin ids | `tests/test_vault_schema_lint_placeholder.py::TestVaultSchemaPlaceholder::test_placeholder_names_are_the_example_plugin_ids` |
| Live vault schema lint exits 0 | `.venv/bin/python scripts/vault_schema_lint.py --vault /opt/second-brain/vault --report /tmp/schema-lint-bip39-green.md --strict-warn` |

## Threat notes

**Tags:** path-traversal, injection

- Asset: the product vault schema gate. Treating a real product folder as a placeholder would hide a missing registration.
- path-traversal: a placeholder folder is still walked. An undeclared child directory errors (`test_placeholder_rejects_an_undeclared_directory`). The exemption is the directory name, not a pass for everything under it.
- injection: the four example ids are an exact frozenset match on the directory name. They are not passed to a shell. Any other unregistered name still fails.

## Things that look bad but are actually fine

1. `red_cmd` is `git grep` for the new test name on `master`, and it exits 1. The pytest that failed before the sync now passes, so it is `green_cmd`. `edit_guard: allow_test_edits` records that this hotfix landed that red test in the same change as the fix.
2. The product script is a byte copy of the harness source of truth. Running it rewrites a schema report only when `--report` is set or the default vault report path is used. `01-Projects/my-product/` was not deleted.
3. The fleet gate `vault_schema_lint_sot` already reads the harness copy, which was green before this product sync. This change aligns `validate.py`, which runs the product copy.

## Merge Danger

**Door:** two-way
**Blast Radius:** module
**Surface:** internal
**Feature flag:** not-applicable (lint only; revert the placeholder set to restore the old error)
