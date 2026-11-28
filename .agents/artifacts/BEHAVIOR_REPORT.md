# BEHAVIOR-REPORT — QA Campaign Fixes (`fix/qa-campaign-2026-11-28`)

**Marker:** BEHAVIOR-REPORT
- **Target:** `/home/debian/bip39lab`
- **Branch / Base:** `fix/qa-campaign-2026-11-28` (`master..HEAD`)
- **Surface:** Web UI (Playwright E2E) + Product Smoke (`scripts/product_smoke.py`, `scripts/run_e2e_smoke.py`)

| Clause | Result | Evidence |
|--------|--------|----------|
| `npx playwright test -g "S16 send addresses\|S60c manual combine with empty passphrase"` | pass | `2 passed (22.2s)`, exit 0 (`S16 send addresses → Network session bridge`, `S60c manual combine with empty passphrase after non-empty split mismatches`) |
| `python3 scripts/run_e2e_smoke.py` (`smoke:e2e`) | pass | `✅ smoke:e2e exit=0` |
| `python3 scripts/product_smoke.py --root .` | fail | `1/2 smoke step(s) failed`: `smoke:e2e` exit 0; `smoke:unit` exit 1 (`264 passed, 2 failed, 1 skipped` — 2 pre-existing failures in `tests/test_comet_ship_gate.py` from `master` harness reinstall `5ea6433`, unrelated to `QA-01..QA-07`) |

NEXT_SKILL=/pr_review --validate
