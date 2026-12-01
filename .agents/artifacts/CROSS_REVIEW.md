# CROSS-REVIEW — fix/qa-campaign-2026-11-28

## Gate repair addendum (2026-12-01)

**Marker:** CROSS-REVIEW
- **Base / Head:** `HEAD~1`..`HEAD` (`676f25a`)
- **Scope:** 11 files, +129 / -22, `non_test_loc=129`, `prose_only=false`
- **Secrets:** `check_secrets_diff.py --base HEAD~1 --head HEAD` clean
- **Blockers:** 0
- **Majors:** 0
- **Nits:** 0
- **Tier A obsolete:** 0

### Personas

- **Security Guru:** none. The diff does not log, store, or transmit mnemonics, entropy, seeds, or private keys. `comet_required: false` still requires Playwright specs and S-ids. Balance-failure-as-zero is untouched. No `eval` of config.
- **Maintainability Expert:** none. Product forks of `check_comment_audit.py`, `web_e2e_contract.py`, and `product_trait_contract.py` are listed in `.agents/harness_protect_scripts.txt` so the next `install_into_product.sh` rsync excludes them. Comment-only harness lines stay unprotectable on purpose; `test_gate_comments_avoid_history_and_unowned_todo` fails if a reinstall restores the flagged wording.
- **Domain Specialist:** none. Missing `docs/E2E_COMET_SCENARIOS.md` stays a warning only when the plugin says `comet_required: false` (ROADMAP t238u). Default (flag omitted) still fails closed. Generated `*.bundle.js` comments are vendor text and do not count against the empty comment-audit floor.
- **Process lens:** one session, one red run then one green run, no lost decision. Follow-up for the retro, not a blocker: harness reinstalls keep clobbering these forks; the protect list is the recurrence check for the three contract files.

### Obsolete / cleanup (scoped)

**Scope:** `diff: HEAD~1..HEAD`
**Skill:** `/cross_review`
**Protocol:** `.agents/policy/OBSOLETE_CLEANUP_SCAN.md`

| Tier | Item | Conf | Verdict | Evidence |
|------|------|-----:|---------|----------|
| C | `scripts/web_e2e_contract.py` comet-doc warning path | 0.1 | keep | `tests/test_comet_ship_gate.py` asserts pass when `comet_required` is false and fail when the flag is omitted |
| C | `*.bundle.js` skip in `check_comment_audit.py` | 0.1 | keep | `tests/test_comment_audit_vendor_skip.py` writes `app.bundle.js` with a TODO and expects exit 0; bundles are the offline lab runtime |
| C | `.agents/harness_protect_scripts.txt` new rows | 0.1 | keep | `install_into_product.sh` `_load_protect` excludes these paths from harness rsync |

No Tier A or Tier B items in this diff. Whole-repo cruft is out of scope — run `/sweep`.

### Looks bad but is fine

1. Skipping `node_modules` and `*.bundle.js` hides third-party TODOs. Those files are vendored; product TODOs in `src/` still fail the empty-floor ratchet (`test_product_todo_still_fails_without_baseline`).
2. `comet_required: false` means ship gates do not require `docs/E2E_COMET_SCENARIOS.md`. Playwright config, specs, and S-ids remain mandatory, and the default without the flag still fails closed.
3. Three one-line comment edits in harness scripts are wording only. They stop the history/TODO classifiers from counting an empty baseline as a regression.

✅ CROSS-REVIEW DONE  blockers=0  tier_a=0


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

## Gate repair addendum (2026-11-28)

- **Base / Head:** `master`..`HEAD` after `fix(gates): honor comet_required false and clear validate`
- **Secrets scan:** clean (`check_secrets_diff.py --base master --head HEAD`)
- **Blocker count:** 0
- **Security Guru:** none. The Comet opt-out does not send mnemonics, seeds, or keys. Balance failure stays `unknown`. Type-ignore removal does not change derivation.
- **Maintainability Expert:** none as a blocker. `_vault_fn` is copied in `kanban_fs.py` and `kanban_ensure_spec.py` (follow-up, not a ship blocker).

  ### Obsolete / cleanup (scoped)

  **Scope:** gate-repair paths (`web_e2e_contract.py`, `product_trait_contract.py`, `check_comment_audit.py`, optional-import helpers)
  **Protocol:** `.agents/policy/OBSOLETE_CLEANUP_SCAN.md`

  - **Tier A:** 0
  - **Tier B:** 0
  - **Tier C:** duplicated `_vault_fn` kept so each script still imports alone. Confidence 0.7. Evidence: both helpers are the same eight lines.
  - **Whole-repo cruft:** out of scope — run `/sweep`

- **Domain Specialist:** none. ROADMAP t238u: a missing Comet doc is not a hard failure when `comet_required` is false. Isolation uses Playwright `V2-S7` and secret-wall uses Playwright `V2-S6` when the doc is absent. Default (flag omitted) still fails closed. Covered by `tests/test_comet_ship_gate.py`.
- **Process lens:** one session, gates re-run after the comment-audit and path-test fixes. No lost product decision. Open roadmap items were not implemented (no operator for `/spec` grill).

## §9 Intentional oddities (looks bad but fine)

1. `eval(fs.readFileSync(...))` in `tests/test_qa_regressions.py` and `tests/test_shamir.py` — test-only Node harness loading local IIFE browser bundles (`web/js/bip39lab.bundle.js`, `web/js/shamir-core.js`) to assert browser-bundle behavior in pytest; never run on untrusted input or in production.
2. `sessionStorage.setItem("bip39lab.derivedAddresses", JSON.stringify(addrs))` in `web/js/app.js` — intentionally persists only public Bitcoin addresses for the Network tab session bridge (`SESSION_ADDR_KEY`); no secret material is stored.
3. `web/js/bip39lab.bundle.js` modified alongside `web/js/build-entry.mjs` — expected checked-in static bundle regeneration so `web/` works offline without a runtime bundler.
4. `var ppEl = $("s39PassphraseCombine") || $("s39Passphrase")` in `web/js/slip39-app.js` — falls back at the DOM-element level only (when `#s39PassphraseCombine` is absent), preserving an intentionally empty string in `#s39PassphraseCombine`.

✅ CROSS-REVIEW DONE  blockers=0  obsolete_tier_a=0
NEXT_SKILL=/behavior_validator
