# CROSS-REVIEW

**Marker:** CROSS-REVIEW

- **Command / Base / Head:** `/cross_review` · `master`..`HEAD` (`e09b402`)
- **Secrets:** `check_secrets_diff.py --base master --head HEAD` clean
- **Blockers:** 0
- **Majors:** 0
- **Tier A obsolete:** 0

## Security Guru

none. The exemption is an exact frozenset of four directory names. A registered product with one of those labels still uses the plugin row, because the placeholder branch runs only when the name is missing from the plugin map. Child directories stay on the project allowlist (`test_placeholder_rejects_an_undeclared_directory`). Names are not passed to a shell. The script does not read or log mnemonics, seeds, or keys.

## Maintainability Expert

none. The product copy matches the harness source of truth. `scripts/validate.py` is the caller (`_vault_schema_lint_gate`). Tests load the file by path.

### Obsolete / cleanup (scoped)

Touched paths only: `scripts/vault_schema_lint.py`, `tests/test_vault_schema_lint_placeholder.py`, `PR_DRAFT.md`.

| Item | Conf | Verdict | Evidence |
|------|-----:|---------|----------|
| `scripts/vault_schema_lint.py` | 0.05 | keep | Called by `scripts/validate.py` (`infra/scripts` then `scripts/`). New tests and `tests/test_vault_schema_allows.py` load it by path. |
| Registration error for other names | 0.05 | keep | Still the branch for any name outside the four example ids. |
| Comment “stub pointers left by hygiene” | 0.1 | keep | Pre-existing note on the vault-root `QA` allow entry. Not a TODO and not in the new hunk. |
| `PR_DRAFT.md` rewrite | 0.2 | keep | Current hotfix draft. Previous QA draft remains on `master`. |

Tier A: none. Tier B: none. Tier C: the four rows above.

## Domain Specialist

none. No derivation, wordlist, balance, or retention path changed. Balance-unknown and no-retention rules are untouched. A real fleet product is not hidden: `my-product` is not a row in the product map, and a future registered label skips the placeholder branch.

## Process lens

none as a ship blocker. One session. The new tests failed (3) before the script sync and passed after it. Waiting night-shift proposals were not implemented in this diff. That choice belongs in the session log, not a code change.

## Things that look bad but are actually fine

1. Diff churn is over the large-review line because `PR_DRAFT.md` was replaced. The script hunk is the placeholder note plus the report notes section.
2. `red_cmd` greps `master` and exits 1. The test file exists only on this branch.
3. The live vault folder was not deleted. The lint report for this check was written under `/tmp`.

✅ CROSS-REVIEW DONE  blockers=0  tier_a=0
