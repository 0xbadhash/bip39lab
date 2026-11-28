# CODE-REVIEW — fix/qa-campaign-2026-11-28

- **Target:** `/home/debian/bip39lab`
- **Command / Base / Head:** `/code_review` · `master`..`HEAD` (`be4337a`)
- **Scope baseline (`review_scope.py`):** 11 files, +295 / -89 lines, `non_test_loc=216`, `prose_only=false`, `skip_heavy_review=false`
- **Secrets scan (`check_secrets_diff.py`):** `✅ secret scan clean (master...HEAD)`
- **Comment audit (`check_comment_audit.py`):** `✅ comment audit: no history/dead-code/TODO findings` · ratio `72732 / 472485 = 0.15`
- **P0 count:** `0`
- **Follow-ups:** `0`
- **Findings accepted:** none (`P0=0`, `follow_ups=0`)
- **Findings rejected:** none
- **Smoke / tests run:** `python3 -m pytest -q tests/test_balance.py tests/test_qa_regressions.py tests/test_shamir.py` → `39 passed` (0.37s)

## Standards

- **Coding standards:** Clean diff across Python (`src/bip39lab/balance.py`, `src/bip39lab/bip32.py`), JS (`web/js/app.js`, `web/js/build-entry.mjs`, `web/js/shamir-core.js`, `web/js/slip39-app.js`, rebuilt `web/js/bip39lab.bundle.js`), and tests (`tests/test_balance.py`, `tests/test_qa_regressions.py`, `tests/test_shamir.py`, `e2e/slip39.spec.ts`).
- **Fowler smell baseline:** No `Duplicated Code` (BIP-174 CompactSize parsing extracted into `readCompactSize`), no `Primitive Obsession` / `Shotgun Surgery` / `Speculative Generality` / `Dead Code` introduced.

## Spec

- **QA-01..QA-07 fidelity:**
  - `src/bip39lab/balance.py`: `_fetch_esplora_style` guards non-dict JSON and non-dict `chain_stats` (returns `BalanceResult("unknown", None, ...)` instead of treating malformed responses as zero or crashing); covered by `tests/test_balance.py`.
  - `src/bip39lab/bip32.py`: `parse_path` validates `m/`/`M/` prefix, rejects empty components, non-digit indices, negative numbers, and indices `>= HARDENED`; covered by `tests/test_qa_regressions.py`.
  - `web/js/app.js`: `saveSessionAddresses` persists non-empty public derived addresses to `sessionStorage` (`bip39lab.derivedAddresses`) for the Network session bridge and removes the key when empty.
  - `web/js/build-entry.mjs` (+ `web/js/bip39lab.bundle.js`): `readCompactSize` + `inspectPsbt` handle `0xfd`/`0xfe`/`0xff` CompactSize lengths and fail closed on truncated PSBTs or unterminated maps; covered by `tests/test_qa_regressions.py`.
  - `web/js/shamir-core.js`: `fromHex`, `parseShare`, and `combineShares` reject empty/non-hex strings, non-numeric share indices, empty/mismatched payload lengths, and conflicting duplicate-index shares; covered by `tests/test_shamir.py`.
  - `web/js/slip39-app.js` (+ `e2e/slip39.spec.ts`): `combineShares` preserves an intentionally empty `#s39PassphraseCombine` value instead of falling back to `#s39Passphrase`; covered by `S60c` in `e2e/slip39.spec.ts`.

## Correction checks

- none (no accepted findings)

✅ CODE-REVIEW DONE  p0=0  follow_ups=0
NEXT_SKILL=/cross_review
