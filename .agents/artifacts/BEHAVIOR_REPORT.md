# BEHAVIOR-REPORT

**Marker:** BEHAVIOR-REPORT
**Contract:** .agents/artifacts/BEHAVIOR_CONTRACT.md
**Target:** `scripts/vault_schema_lint.py` CLI against `/opt/second-brain/vault` and temp vaults under `/tmp/vsl-behavior`

## Results

| Clause | Status | Evidence |
|--------|--------|----------|
| 1 Live vault `--strict-warn` exits 0 | pass | `schema-lint: 0 error(s), 0 warning(s)`, EXIT 0. Report notes `01-Projects/my-product/: placeholder label, not a fleet product`. |
| 2 `my-product` with `challenges/note.md` and `decisions.md` exits 0 and is a note | pass | EXIT 0. Report contains `placeholder label, not a fleet product` and `Errors: 0`. |
| 3 `example-api/secrets` exits non-zero and names an undeclared directory | pass | EXIT 1. stderr and report: `undeclared directory`. |
| 4 `not-a-product` exits non-zero and names a missing registration | pass | EXIT 1. `no product_plugin registration (not in products.yaml / project_label)`. |
| 5 Missing vault path exits non-zero and does not print a pass line | pass | EXIT 2. `ERROR vault missing: /tmp/vsl-behavior/no-such-vault`. No `schema-lint: 0` line. |

## Summary

- pass: 5 · fail: 0 · blocked: 0
- NEXT_SKILL=/pr_review --validate
