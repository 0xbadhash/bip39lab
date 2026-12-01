# BEHAVIOR-REPORT — QA Campaign Fixes (`fix/qa-campaign-2026-11-28`)

**Marker:** BEHAVIOR-REPORT
- **Target:** `/home/debian/bip39lab`
- **Branch / Base:** `fix/qa-campaign-2026-11-28` (`master..HEAD`)
- **Surface:** Web UI (Playwright E2E) + Product Smoke (`scripts/product_smoke.py`, `scripts/run_e2e_smoke.py`)

| Clause | Result | Evidence |
|--------|--------|----------|
| `npx playwright test -g "S16 send addresses\|S60c manual combine with empty passphrase"` | pass | `2 passed (22.2s)`, exit 0 (`S16 send addresses → Network session bridge`, `S60c manual combine with empty passphrase after non-empty split mismatches`) |
| `python3 scripts/run_e2e_smoke.py` (`smoke:e2e`) | pass | `✅ smoke:e2e exit=0` |
| `python3 scripts/product_smoke.py --root .` | pass | Re-run 2026-12-01: `smoke:unit` exit 0 and `smoke:e2e` exit 0 (`2 smoke step(s) passed`). `validate.py full` 9/9. Operator-visible lab pages were not changed; the repair is the ship gates. |
| Gate repair 2026-12-01: `python3 scripts/validate.py full` and `python3 scripts/product_smoke.py --root .` | pass | validate 9/9 gates passed. smoke unit exit 0 and e2e exit 0. No lab page, mnemonic, or balance behavior changed. |

NEXT_SKILL=/pr_review --validate
