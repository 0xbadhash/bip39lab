# CODE-REVIEW

**Marker:** CODE-REVIEW

- **Target:** `/home/debian/bip39lab`
- **Command / Base / Head:** `/code_review` · `master`..`HEAD` (`e09b402`)
- **Scope baseline (`review_scope.py`):** 3 files, +141 / -77, `non_test_loc=136`, `prose_only=false`, `skip_heavy_review=false`
- **Secrets scan (`check_secrets_diff.py`):** clean (`master...HEAD`)
- **Comment audit (`check_comment_audit.py --diff master...HEAD --strict`):** no history, dead-code, or unowned TODO findings
- **Comment ratio:** `1421 / 52535 = 0.03`
- **P0 count:** 0
- **Follow-ups:** 0
- **Findings accepted:** none
- **Findings rejected:** none
- **Smoke / tests run:** `.venv/bin/python -m pytest -q` → 272 passed, 1 skipped. Live `.venv/bin/python scripts/vault_schema_lint.py --vault /opt/second-brain/vault --report /tmp/schema-lint-bip39-green.md --strict-warn` → exit 0, 0 errors, 0 warnings.

## Standards

- The script change is the harness placeholder rule: example folder names `product`, `my-product`, `example-api`, and `example` are notes. Registered labels still win, because the placeholder branch runs only when the name is absent from the plugin map. Children stay on `PROJECT_DIR_ALLOW`.
- Fowler smell baseline: no new mysterious name, duplicated allowlist, or speculative extra exemption. `herm-config` stays a separate files-only case. The new tests load the script by path, same as `tests/test_vault_schema_allows.py`.

## Spec

- AC “`my-product` is a note”: `test_placeholder_my_product_is_noted_not_an_error` failed before the sync on `no product_plugin registration` and passes after it.
- AC “undeclared child still fails”: `test_placeholder_rejects_an_undeclared_directory` requires `undeclared directory` for `example-api/secrets`. Before the sync the report stopped at the registration error.
- AC “names match the example ids”: `test_placeholder_names_are_the_example_plugin_ids`.
- Out of scope, and not in this diff: Option C, Electrum, entropy UI, classroom use cases, and deleting `web/js/crypto-core.js`.

## Correction checks

- none (no accepted findings)

✅ CODE-REVIEW DONE  p0=0  follow_ups=0
