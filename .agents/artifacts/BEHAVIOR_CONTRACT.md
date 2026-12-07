# Behavior contract — vault schema placeholder

Surface: `scripts/vault_schema_lint.py` CLI. No lab page.

1. Live vault `/opt/second-brain/vault` with `--strict-warn` exits 0.
2. A vault whose only project is `01-Projects/my-product/` with `challenges/note.md` and `decisions.md` exits 0, and the report says `placeholder label, not a fleet product`.
3. A vault with `01-Projects/example-api/secrets/` exits non-zero, and the report says `undeclared directory`.
4. A vault with `01-Projects/not-a-product/TODO.md` exits non-zero, and the report says `no product_plugin registration`.
5. Empty input: a missing vault path exits non-zero and does not print a pass line.
