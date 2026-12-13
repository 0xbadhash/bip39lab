# Release runbook — v0.16.93

**Date:** 2026-12-13
**Tag:** `v0.16.93`
**Prior:** `v0.16.92`
**Scope:** Forensic design, CSP (`style-src 'self'`), navigation, theme, and route remediation.

## Smoke

| Step | Command | Result |
|------|---------|--------|
| pytest | `.venv/bin/python -m pytest -q` | 273 passed, 1 skipped |
| e2e smoke | `.venv/bin/python scripts/product_smoke.py --root .` | 2/2 passed |
| web_e2e | `.venv/bin/python scripts/check_web_e2e.py --root .` | exit 0 |
| validate | `.venv/bin/python scripts/validate.py full` | 9/9 gates passed |
| stamp | `.venv/bin/python scripts/stamp_site_version.py` | 0.16.93 |

## Evidence pack

- `hard_gates`: ok=True, score=100 (`pr_validator.py`)
- `pytest`: 273 passed, 1 skipped
- `product_smoke`: unit + e2e smoke passed
- `check_web_e2e`: passed

## Rollback

1. `git checkout v0.16.92 -- VERSION web/ package.json pyproject.toml`
2. `.venv/bin/python scripts/stamp_site_version.py`
3. Reload nginx if `/etc/nginx` was synced.

## §9 notes

1. nginx root already `/home/debian/bip39lab/web` — tag = live.
2. Optional host nginx sync for 301s: `sudo cp /home/debian/bip39lab/deploy/nginx-bip39.catalyxt.xyz.conf /etc/nginx/sites-available/bip39.catalyxt.xyz && sudo nginx -t && sudo systemctl reload nginx`.
3. `web/v2/VERSION` remains `0.17.140-v2` (dual-stamp contract).
