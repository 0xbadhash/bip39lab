<!-- QA-CAMPAIGN-REPORT -->
# QA Campaign Report — bip39lab

- **Target**: `/home/debian/bip39lab`
- **Mode**: Baseline + deep bug hunt (read-only on source code; artifacts only)
- **Inventory**: [QA_CAMPAIGN_INVENTORY.md](file:///home/debian/bip39lab/.agents/artifacts/QA_CAMPAIGN_INVENTORY.md)

## Baseline Test Results
- **Unit (`pytest`)**: `.venv/bin/python -m pytest -q --timeout=60 --timeout-method=thread` → **255 passed, 1 skipped in 31.17s** (exit 0)
- **E2E Smoke (`run_e2e_smoke.py`)**: `.venv/bin/python scripts/run_e2e_smoke.py` → **3 passed (1.1m)** (`S0 smoke load`, `S0b theme`, `S0c keyboard`; exit 0)
- **Hardcodes (`check_hardcodes.py`)**: **✅ no hardcodes** (exit 0)
- **Lint (`ruff`)**: `.venv/bin/ruff check src tests` → **All checks passed!** (exit 0)
- **Typecheck (`mypy`)**: `.venv/bin/mypy src` → **Success: no issues found in 14 source files** (exit 0)

---

## Confirmed Bugs (7)

### QA-01 — High: `saveSessionAddresses` deletes `bip39lab.derivedAddresses` and does not save it
- **Location**: `web/js/app.js:927-949` (`saveSessionAddresses`), called from `sendToNetwork()` (`web/js/app.js:1768-1773`)
- **Root Cause**: `saveSessionAddresses(result)` collects deduplicated addresses into `addrs`, then executes `sessionStorage.removeItem("bip39lab.derivedAddresses")` instead of `sessionStorage.setItem("bip39lab.derivedAddresses", JSON.stringify(addrs))`. Meanwhile `web/js/network-api.mjs:206-216` (`loadSessionAddresses`) and `web/js/network-app.js:210-231` (`loadFromLab`) read `bip39lab.derivedAddresses` from `sessionStorage`.
- **Reproduction**: Ran `npx playwright test -g "S16 send addresses"` (`e2e/lab.spec.ts:453`). Failed at line 464: `expect(addrs).toMatch(/tb1|bc1/i)` received `""`.
- **Proposed Fix**: Replace `sessionStorage.removeItem("bip39lab.derivedAddresses");` with `sessionStorage.setItem("bip39lab.derivedAddresses", JSON.stringify(addrs));` (only when `addrs.length > 0`).

### QA-02 — Medium: SLIP-39 `onCombine` cannot test an empty passphrase after a non-empty split
- **Location**: `web/js/slip39-app.js:119-120` (`onCombine`)
- **Root Cause**:
  ```js
  var pp = (($("s39PassphraseCombine") && $("s39PassphraseCombine").value) || "");
  if (!pp && $("s39Passphrase")) pp = $("s39Passphrase").value || "";
  ```
  Because `!pp` is truthy for `""`, clearing `#s39PassphraseCombine` after splitting with a non-empty `#s39Passphrase` silently falls back to the split passphrase, causing combine to falsely succeed instead of testing an empty combine passphrase.
- **Reproduction**: Split a 2-of-3 secret with `#s39Passphrase = "correct"`, clear `#s39PassphraseCombine` to `""`, and click Combine (`#btnS39Combine`). `api.combineShares` receives `"correct"` instead of `""` and reports `Match` instead of `Mismatch`.
- **Proposed Fix**: Remove the fallback (`if (!pp && ...)`), or only read `#s39Passphrase` if `#s39PassphraseCombine` element does not exist in the DOM.

### QA-03 — Medium: `ShamirLab.combineShares` silently overwrites conflicting duplicate indices and zero-pads mismatched lengths
- **Location**: `web/js/shamir-core.js:149-177` (`combineShares`)
- **Root Cause**:
  1. Line 157 (`byIdx[idx] = sh.payload;`) overwrites an existing entry for `idx` without checking whether `sh.payload` differs from the prior payload (unlike `src/bip39lab/shamir.py:160-162`).
  2. Lines 167-175 never verify that all share payloads have equal length. If a share is shorter than `keys[0]`, `byIdx[xs[i]][bi]` is `undefined` and `undefined & 0xff === 0`, silently padding missing bytes with `0x00`.
- **Reproduction**: Verified in Node against `web/js/shamir-core.js`:
  - Duplicate index with conflicting payload `[9,9,9,9]` returned `[42, 23, 214, 150]` instead of throwing.
  - Truncated second share (`slice(0, 2)`) returned `[1, 2, 219, 156]` instead of throwing.
- **Proposed Fix**: Compare duplicate index payloads byte-for-byte and throw `new Error("inconsistent shares")` on mismatch; check `payload.length === length` for all shares and throw `new Error("share payload length mismatch")` if any differ.

### QA-04 — Low: `ShamirLab.parseShare` / `fromHex` silently accept non-hex and trailing garbage
- **Location**: `web/js/shamir-core.js:91-99` (`fromHex`), `web/js/shamir-core.js:183-190` (`parseShare`)
- **Root Cause**: `parseShare` uses `parseInt(parts[1], 10)` without checking `/^\d+$/`, and `fromHex` uses `parseInt(hex.substr(i * 2, 2), 16)` without checking `/^[0-9a-fA-F]+$/`. Non-hex pairs evaluate to `NaN`, which `Uint8Array` coerces to `0x00`.
- **Reproduction**: Verified in Node: `ShamirLab.parseShare("share:1xyz:zzzz")` returned `{ index: 1, payload: Uint8Array(2) [ 0, 0 ] }` without throwing.
- **Proposed Fix**: Validate `/^\d+$/` on `parts[1]` in `parseShare` and `/^[0-9a-fA-F]*$/` (and non-empty) on `hex` in `fromHex`.

### QA-05 — Medium: `inspectPsbt` misparses `0xfe`/`0xff` CompactSize varints and returns `ok` on truncated PSBTs
- **Location**: `web/js/build-entry.mjs:288-305` (`inspectPsbt`, bundled into `web/js/bip39lab.bundle.js`)
- **Root Cause**: CompactSize decoding only handles `< 0xfd` and `0xfd` (uint16). A `0xfe` (uint32) or `0xff` (uint64) length prefix is treated as literal byte length `254`/`255`, desynchronizing the parser. Bounds failures (`i + 2 > bytes.length`, `i >= bytes.length`) `break` out of the loop and still return `{ status: "ok", ... }`.
- **Reproduction**: Verified in Node against `web/js/bip39lab.bundle.js`:
  - `inspectPsbt("70736274ff" + "fd01")` (truncated) returned `status: 'ok'`.
  - `inspectPsbt("70736274ff" + "0100" + "fe00000000" + "00")` (`0xfe` uint32 zero-length value followed by `0x00` map terminator) returned `status: 'ok', mapCount: 0, globalKeys: 0` instead of `mapCount: 1, globalKeys: 1`.
- **Proposed Fix**: Decode `0xfe` (4-byte LE) and `0xff` (8-byte LE) CompactSize lengths in a helper, and return `{ status: "error", detail: "truncated PSBT" }` on unexpected EOF. Rebuild `web/js/bip39lab.bundle.js` after editing.

### QA-06 — Medium: `_fetch_esplora_style` crashes with `AttributeError` on non-object JSON
- **Location**: `src/bip39lab/balance.py:55-60` (`_fetch_esplora_style`)
- **Root Cause**: Line 55 calls `data.get("chain_stats")` without checking `isinstance(data, dict)`. When an endpoint returns valid JSON that is a list, string, number, or `null` (e.g. `[]`), `AttributeError` is raised and is not in the caught tuple `(HTTPError, URLError, TimeoutError, ValueError, KeyError, TypeError)`.
- **Reproduction**: Verified with Python `unittest.mock.MagicMock` returning `b"[]"`: raised `AttributeError: 'list' object has no attribute 'get'` instead of returning `BalanceResult("unknown", None, ...)`.
- **Proposed Fix**: Check `if not isinstance(data, dict): return BalanceResult("unknown", None, f"{label}: unexpected JSON shape")` (and/or include `AttributeError` in the handler).

### QA-07 — Low: `parse_path` strips `m/` globally and accepts negative/out-of-range indices
- **Location**: `src/bip39lab/bip32.py:43-55` (`parse_path`)
- **Root Cause**: `path.strip().replace("m/", "").replace("M/", "")` removes `"m/"` anywhere in the string rather than only as a leading prefix, and `int(...)` accepts negative numbers or values `>= HARDENED`, which later fail with `struct.error` inside `ckd_priv` (`struct.pack(">I", index)`).
- **Reproduction**: Verified in Python: `derive_path(mnemonic_to_seed(...), parse_path("m/44'/-1"))` raised `struct.error: 'I' format requires 0 <= number <= 4294967295`.
- **Proposed Fix**: Strip only a leading `m/` or `M/`, validate `0 <= num < HARDENED` for each component before applying `HARDENED`, and raise `ValueError` on invalid components.
