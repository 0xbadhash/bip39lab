# CROSS-REVIEW

**Marker:** CROSS-REVIEW
**Base:** HEAD~1
**Head:** HEAD (`fix(gates): treat Comet as optional when CEO t238u says it is not a ship gate`)
**Secrets:** `check_secrets_diff.py --base HEAD~1 --head HEAD` clean

Blockers: 0. Majors: 0. Nits: 0. Tier A obsolete: 0.

## Security

None. `comet_required` is a plugin boolean. It does not skip the hardcode scan, secret-diff scan, or Playwright secret-wall evidence. The default stays fail-closed when the flag is omitted. No mnemonic, seed, or shell interpolation was added.

## Maintainability

None. The waiver is one helper (`comet_is_required` / `category_evidence`) plus the stdlib parser fields the venv needs because PyYAML is absent. `tests/test_comet_ship_gate.py` locks both the default and this repo.

### Obsolete / cleanup (scoped)

| Item | Conf | Verdict | Evidence |
|------|------|---------|----------|
| Tier A | — | none | Diff has no tracked secret, debug page, or re-export |
| Tier B | — | none | `comet_is_required` is the only new branch; tests call it through `validate_web_e2e` |
| `docs/E2E_COMET_SCENARIOS.md` | 0.2 | keep absent | CEO t238u deleted it. This diff does not restore it. `git ls-files` would not list it |
| `scripts/web_e2e_contract.py` | 0.1 | keep | `check_web_e2e.py` and hard gates import `validate_web_e2e` |
| Duplicate `property_tests` key | 0.8 | removed in this diff | Plugin now has one block so the first-key stdlib parser matches the intended modules |

Out of scope for a whole-repo cruft pass — run `/sweep`.

## Domain

None. No BIP-39 checksum, wordlist, derivation, or balance path changed. Unknown-versus-zero balance behavior is untouched. The lab still does not retain seeds.

## Things that look bad but are actually fine

1. `check_web_e2e.py` warns that the Comet doc is absent. That warning is the recorded CEO drop.
2. Trait output names Playwright `S7` and `S6` without a Comet file. Those titles are the ship evidence while the doc stays deleted.
3. The stdlib parser still keeps only the first `property_tests` block. One block is why that limit is safe.
