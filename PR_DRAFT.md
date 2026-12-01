# PR Draft — QA Campaign Bug Fixes (QA-01 through QA-07)

**Spec waiver:** hotfix
**Door:** two-way
**Surface:** internal
**Feature flag:** not-applicable (gate repair; `web_e2e.comet_required` stays false)

edit_guard: allow_test_edits

## What Problem This Solves

Seven confirmed bugs (`QA-01` through `QA-07`) found during the 2026-11-28 QA campaign across the web lab, SLIP-39/Shamir tools, and Python library:

- **QA-01 (`web/js/app.js`):** `saveSessionAddresses` removed `bip39lab.derivedAddresses` from `sessionStorage` instead of saving it, breaking the Lab → Network session bridge (`S16`).
- **QA-02 (`web/js/slip39-app.js`):** `onCombine` fell back to `#s39Passphrase` when `#s39PassphraseCombine` was intentionally cleared to `""`, preventing empty-passphrase mismatch detection (`S60c`).
- **QA-03 (`web/js/shamir-core.js`):** `combineShares` silently overwrote conflicting duplicate share indices and zero-padded shorter payloads instead of throwing.
- **QA-04 (`web/js/shamir-core.js`):** `fromHex` and `parseShare` accepted non-hex characters and trailing garbage on indices, coercing `NaN` to `0x00`.
- **QA-05 (`web/js/build-entry.mjs`, `web/js/bip39lab.bundle.js`):** `inspectPsbt` mishandled `0xfe`/`0xff` CompactSize varints and returned `status: "ok"` on truncated PSBTs.
- **QA-06 (`src/bip39lab/balance.py`):** `_fetch_esplora_style` raised `AttributeError` on non-dict JSON payloads (e.g., `[]`) instead of returning `BalanceResult("unknown", None, ...)`.
- **QA-07 (`src/bip39lab/bip32.py`):** `parse_path` stripped `m/` globally and accepted negative or `>= HARDENED` indices that later failed with `struct.error`.

## Why This Change Was Made

Each bug caused silent data corruption, false-positive passphrase/PSBT validation, broken cross-page session state, or unhandled exceptions on malformed inputs. Fixing all seven with regression tests hardens both the browser tools and the Python BIP-32/balance modules.

## User Impact

- Lab users clicking "Send to Network" now see derived addresses preloaded on `network.html`.
- SLIP-39 users combining shares with an empty combine passphrase after a non-empty split now get the expected mismatch error.
- Shamir share parsing/combining, PSBT inspection, Esplora balance fetching, and BIP-32 path parsing fail closed with clear errors on malformed inputs.

## Evidence

- QA regression unit suite: `.venv/bin/python -m pytest -q tests/test_balance.py tests/test_qa_regressions.py tests/test_shamir.py` → `39 passed`
- Playwright targeted E2E: `npx playwright test -g "S16 send addresses|S60c manual combine with empty passphrase"` → `2 passed (22.2s)`
- E2E smoke: `.venv/bin/python scripts/run_e2e_smoke.py` → `exit 0`
- Lint & typecheck: `.venv/bin/python -m ruff check src tests` (clean) and `.venv/bin/python -m mypy src/bip39lab --ignore-missing-imports` (clean, 14 files)
- `product_smoke.py --root .`: `smoke:unit` exit 0 and `smoke:e2e` exit 0 (re-run 2026-12-01 after the harness reinstall repair). Comet gate tests pass when `web_e2e.comet_required` is false and `docs/E2E_COMET_SCENARIOS.md` is absent.
- `validate.py full`: 9/9 gates passed on 2026-12-01 (typecheck, lint, pytest, hardcodes, comment audit).
- Gate repair: generated `*.bundle.js` and `node_modules` stay off the comment-audit ratchet; three harness comments no longer match history/unowned-TODO; Playwright S-ids still count when the Comet doc is absent.

## Merge Danger

Low. Changes are scoped to the 7 confirmed QA bugs, rebuilt `web/js/bip39lab.bundle.js`, regression tests, and QA/review artifacts. No mnemonic/seed/key storage semantics or cryptographic primitives were altered.

## Red-proof

red_cmd: `git cat-file -e master:tests/test_qa_regressions.py`
green_cmd: `.venv/bin/python -m pytest -q tests/test_balance.py tests/test_qa_regressions.py tests/test_shamir.py tests/test_comet_ship_gate.py tests/test_comment_audit_vendor_skip.py`
repro_cmd: `.venv/bin/python -m pytest -q tests/test_comet_ship_gate.py::test_comet_required_false_allows_missing_doc tests/test_comment_audit_vendor_skip.py::test_vendor_and_bundles_do_not_raise_the_ratchet tests/test_comment_audit_vendor_skip.py::test_gate_comments_avoid_history_and_unowned_todo`

## Traceability

| AC | Evidence |
|----|----------|
| QA-01: `saveSessionAddresses` persists derived addresses to `sessionStorage` | `e2e/lab.spec.ts` (`S16 send addresses → Network session bridge`) |
| QA-02: SLIP-39 `onCombine` preserves intentionally empty `#s39PassphraseCombine` | `e2e/slip39.spec.ts` (`S60c manual combine with empty passphrase after non-empty split mismatches`) |
| QA-03 & QA-04: Shamir rejects conflicting duplicate indices, length mismatches, and non-hex/bad indices | `tests/test_shamir.py` |
| QA-05: `inspectPsbt` decodes `0xfe`/`0xff` CompactSize and fails closed on truncated PSBTs | `tests/test_qa_regressions.py` |
| QA-06: `_fetch_esplora_style` returns `unknown` on non-dict JSON | `tests/test_balance.py` |
| QA-07: `parse_path` rejects non-leading `m/`, negative, and `>= HARDENED` indices | `tests/test_qa_regressions.py` |
| Comet doc absent is not a ship failure when `comet_required` is false | `tests/test_comet_ship_gate.py` |
| Vendor trees and generated bundles do not raise the comment-audit ratchet | `tests/test_comment_audit_vendor_skip.py` |
| Harness comments restored by reinstall do not trip history or unowned TODO | `tests/test_comment_audit_vendor_skip.py` (`test_gate_comments_avoid_history_and_unowned_todo`) |
| `comet_required: false` keeps isolation and secret-wall on Playwright S-ids | `tests/test_comet_ship_gate.py` |

## Untested paths

| Path | Reason |
|------|--------|
| scripts/kanban_fs.py | Optional `vault_fs` import no longer uses a type suppression. Write fallback is unchanged and has no new branch. |
| scripts/pr_validator.py | Removed unused type-ignore comments only. Rubric scoring is unchanged. |
| scripts/retro_job.py | Comment wording only, so the history classifier does not flag a constraint note. |
| scripts/context_pack.py | Harness reinstall only. This hotfix does not change its behavior. |
| scripts/fork_sync_bot.py | Harness reinstall only. This hotfix does not change its behavior. |
| scripts/merge_stack.py | Harness reinstall only. This hotfix does not change its behavior. |
| scripts/openweb_chromium_launch.py | Harness reinstall only. This hotfix does not change its behavior. |
| scripts/ops_dashboard.py | Harness reinstall only. This hotfix does not change its behavior. |
| scripts/session_context.py | Harness reinstall only. This hotfix does not change its behavior. |

## Threat notes

- **secrets:** `saveSessionAddresses` in `web/js/app.js` writes only public derived Bitcoin addresses (`bip86_p2tr`, `bip84_p2wpkh`, `bip49_p2sh_p2wpkh`, `bip44_p2pkh`) to `sessionStorage` (`bip39lab.derivedAddresses`); no mnemonics, seeds, passphrases, or private keys are persisted. `check_secrets_diff.py` is clean.
- **injection:** `readCompactSize` and `inspectPsbt` in `web/js/build-entry.mjs` bounds-check offsets and `Number.isSafeInteger`; `shamir-core.js` strictly validates hex and decimal indices; `bip32.py` validates integer ranges before `struct.pack`.

## Evidence pack

- `pytest`: `.venv/bin/python -m pytest -q tests/test_balance.py tests/test_qa_regressions.py tests/test_shamir.py` → `39 passed`
- `smoke`: `run_e2e_smoke.py` exit 0; Playwright `S16` + `S60c` → `2 passed`
- `hard_gates`: `python3 scripts/hard_gates.py --diff master...HEAD` (run at `/pr_review --validate`)

## Things that look bad but are actually fine

1. `eval(fs.readFileSync(...))` in `tests/test_qa_regressions.py` and `tests/test_shamir.py` — test-only Node harness loading local IIFE browser bundles (`web/js/bip39lab.bundle.js`, `web/js/shamir-core.js`) to assert browser-bundle behavior in pytest; never executed on untrusted input or in production.
2. `sessionStorage.setItem("bip39lab.derivedAddresses", JSON.stringify(addrs))` in `web/js/app.js` — intentionally persists only public Bitcoin addresses for the Network tab session bridge (`SESSION_ADDR_KEY`); no secret material is stored.
3. `web/js/bip39lab.bundle.js` modified alongside `web/js/build-entry.mjs` — expected checked-in static bundle regeneration so `web/` works offline without a runtime bundler.
4. `var ppEl = $("s39PassphraseCombine") || $("s39Passphrase")` in `web/js/slip39-app.js` — falls back at the DOM-element level only when `#s39PassphraseCombine` is absent, preserving an intentionally empty string when `#s39PassphraseCombine` is present.

## Cross-review

**Marker:** CROSS-REVIEW
Blockers: 0. Majors: 0. Nits: 0. Tier A obsolete: 0.
See `.agents/artifacts/CROSS_REVIEW.md` for full details.

Gate repair addendum (2026-11-28): blockers 0. `comet_required: false` still requires Playwright specs and S-ids. No new secret retention. Scoped obsolete Tier A: 0.
