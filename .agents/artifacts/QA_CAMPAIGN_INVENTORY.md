<!-- QA-CAMPAIGN-INVENTORY -->
# QA Campaign Inventory — bip39lab

- **Repo**: `/home/debian/bip39lab`
- **Plugin**: `.agents/product_plugin.yaml` (`product_id: bip39lab`, `languages: [python, typescript]`, `test_runners: [pytest, playwright]`)
- **Mode**: Read-only on source code; artifacts only (`QA_CAMPAIGN_INVENTORY.md`, `QA_CAMPAIGN_REPORT.md`).

## Surface & Module Inventory

### Python Package (`src/bip39lab/`)
| File | Lines | Role |
|---|---:|---|
| `src/bip39lab/__init__.py` | 14 | Package exports |
| `src/bip39lab/__main__.py` | 3 | `python -m bip39lab` entrypoint |
| `src/bip39lab/wordlist.py` | 40 | Vendored BIP-39 English wordlist + SHA-256 integrity check |
| `src/bip39lab/bip39.py` | 87 | Mnemonic generation, validation, PBKDF2-HMAC-SHA512 seed |
| `src/bip39lab/secp256k1.py` | 71 | Minimal non-constant-time secp256k1 point ops |
| `src/bip39lab/bip32.py` | 55 | BIP-32 private CKD and path parsing |
| `src/bip39lab/address.py` | 98 | Base58Check, Bech32, P2PKH, P2SH-P2WPKH, P2WPKH |
| `src/bip39lab/derive.py` | 64 | BIP44 / BIP49 / BIP84 address derivation |
| `src/bip39lab/balance.py` | 239 | Address-only balance lookup (Esplora REST + bitcoind/knots JSON-RPC) |
| `src/bip39lab/cli.py` | 144 | CLI (`generate`, `validate`, `derive`, `balance`) |
| `src/bip39lab/entropy_ui.py` | 90 | Pedagogical ENT & passphrase strength estimator |
| `src/bip39lab/shamir.py` | 199 | Educational GF(256) Shamir secret sharing |
| `src/bip39lab/slip39_lab.py` | 119 | Offline wrap around `shamir-mnemonic` (SLIP-39) |
| `src/bip39lab/seed_scan.py` | 225 | Ops-only random-seed UTXO scan via `scantxoutset` |

### Static Web App (`web/`)
| File | Lines | Role |
|---|---:|---|
| `web/index.html` | — | Main Lab / Tools / Glossary shell (CSP offline) |
| `web/multisig.html` | — | Multisig M-of-N lab (CSP offline) |
| `web/shamir.html` | — | Educational GF(256) Shamir lab (CSP offline) |
| `web/slip39.html` | — | SLIP-39 lab (CSP offline) |
| `web/network.html` | — | Opt-in public mempool/balance lookup (CSP mempool) |
| `web/v2/index.html` | — | V2 use-case tracks |
| `web/js/build-entry.mjs` | 558 | Bundle entry (`bip39lab.bundle.js`): `@scure/bip39`, `@scure/bip32`, `@noble/curves`, PSBT/descriptors/QR |
| `web/js/app.js` | 2223 | Main Lab/Tools/Glossary UI controller |
| `web/js/shamir-core.js` | 213 | Browser GF(256) Shamir core |
| `web/js/shamir-app.js` | 483 | Shamir page UI controller |
| `web/js/slip39-entry.mjs` | 103 | Bundle entry (`slip39.bundle.js`) wrapping `slip39` |
| `web/js/slip39-app.js` | 268 | SLIP-39 page UI controller |
| `web/js/multisig-core.mjs` | 409 | Multisig P2SH/P2WSH script & demo cosigner builder |
| `web/js/multisig-app.js` | 465 | Multisig page UI controller |
| `web/js/network-api.mjs` | 370 | Mempool REST client, parsers, session address bridge |
| `web/js/network-app.js` | 419 | Network page UI controller |
| `web/js/crypto-core.js` | 461 | Legacy non-bundled crypto fallback |
| `web/v2/js/v2-app.js` | 11039 | V2 tracks UI controller |

## Baseline Gates Executed
- `.venv/bin/python -m pytest -q --timeout=60 --timeout-method=thread`: **255 passed, 1 skipped in 31.17s** (exit 0)
- `.venv/bin/python scripts/run_e2e_smoke.py`: **3 passed (1.1m)** (`S0 smoke load`, `S0b theme`, `S0c keyboard`; exit 0)
- `.venv/bin/python scripts/check_hardcodes.py`: **✅ no hardcodes** (exit 0)
- `.venv/bin/ruff check src tests`: **All checks passed!** (exit 0)
- `.venv/bin/mypy src`: **Success: no issues found in 14 source files** (exit 0)
