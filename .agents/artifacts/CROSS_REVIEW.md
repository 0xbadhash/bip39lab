# CROSS-REVIEW — fix/qa-campaign-2026-11-28

- **Target:** `/home/debian/bip39lab`
- **Base / Head:** `master`..`HEAD` (`be4337a`)
- **Scope (`review_scope.py`):** 11 files (`e2e/slip39.spec.ts`, `src/bip39lab/balance.py`, `src/bip39lab/bip32.py`, `tests/test_balance.py`, `tests/test_qa_regressions.py`, `tests/test_shamir.py`, `web/js/app.js`, `web/js/bip39lab.bundle.js`, `web/js/build-entry.mjs`, `web/js/shamir-core.js`, `web/js/slip39-app.js`), `non_test_loc=216`
- **Secrets scan (`check_secrets_diff.py`):** `✅ secret scan clean (master...HEAD)`
- **Blocker count:** `0`
- **Follow-ups:** `0`

## Personas

- **Security Guru:** none — `saveSessionAddresses` in `web/js/app.js` writes only public derived addresses (`bip86_p2tr`, `bip84_p2wpkh`, `bip49_p2sh_p2wpkh`, `bip44_p2pkh`) to `sessionStorage` (no mnemonics/seeds/keys); `readCompactSize`/`inspectPsbt` in `web/js/build-entry.mjs` bounds-check offsets and `Number.isSafeInteger`; `shamir-core.js` strictly validates hex, share indices, payload lengths, and duplicate-index consistency; `bip32.py` rejects malformed/out-of-range derivation paths.
- **Maintainability Expert:** none — CompactSize decoding is factored into a single `readCompactSize` helper, and each fix is paired with targeted regression tests.

  ### Obsolete / cleanup (scoped)

  **Scope:** `diff: master..HEAD`
  **Skill:** `/cross_review`
  **Protocol:** `.agents/policy/OBSOLETE_CLEANUP_SCAN.md`

  - **Tier A (high conf, low blast):** `0` items
  - **Tier B (medium):** `0` items
  - **Tier C (looks dead, keep):** `0` items
  - **Whole-repo cruft:** out of scope — run `/sweep`

- **Domain Specialist:** none — `_fetch_esplora_style` in `src/bip39lab/balance.py` returns `BalanceResult("unknown", None, ...)` on malformed JSON rather than zero; `parse_path` enforces BIP-32 index `< HARDENED` (`0x80000000`); `inspectPsbt` implements BIP-174 CompactSize (`<0xfd`, `0xfd`, `0xfe`, `0xff`) and rejects truncated maps; `slip39-app.js` preserves empty combine passphrases so wrong-passphrase mismatch is detected.
- **Process lens:** `session_context.py --json` reports `phase=approved`, `git_dirty=true` (working tree has modified `QA_CAMPAIGN_INVENTORY.md` and `QA_CAMPAIGN_REPORT.md` from the QA campaign), `remote_sync=no_upstream`. No repeated gate failures in this diff.

## §9 Intentional oddities (looks bad but fine)

1. `eval(fs.readFileSync(...))` in `tests/test_qa_regressions.py` and `tests/test_shamir.py` — test-only Node harness loading local IIFE browser bundles (`web/js/bip39lab.bundle.js`, `web/js/shamir-core.js`) to assert browser-bundle behavior in pytest; never run on untrusted input or in production.
2. `sessionStorage.setItem("bip39lab.derivedAddresses", JSON.stringify(addrs))` in `web/js/app.js` — intentionally persists only public Bitcoin addresses for the Network tab session bridge (`SESSION_ADDR_KEY`); no secret material is stored.
3. `web/js/bip39lab.bundle.js` modified alongside `web/js/build-entry.mjs` — expected checked-in static bundle regeneration so `web/` works offline without a runtime bundler.
4. `var ppEl = $("s39PassphraseCombine") || $("s39Passphrase")` in `web/js/slip39-app.js` — falls back at the DOM-element level only (when `#s39PassphraseCombine` is absent), preserving an intentionally empty string in `#s39PassphraseCombine`.

✅ CROSS-REVIEW DONE  blockers=0  obsolete_tier_a=0
NEXT_SKILL=/behavior_validator
