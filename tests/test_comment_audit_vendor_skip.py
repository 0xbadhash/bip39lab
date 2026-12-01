"""Whole-tree comment audit must ignore vendor trees and generated bundles.

``validate.py full`` ratchets against ``config/comment_audit_baseline.json``.
A missing baseline is an empty floor, so ``node_modules`` and ``*.bundle.js``
(vendored comments) must not count. Product ``TODO`` comments still fail.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from check_comment_audit import classify_comment, main  # noqa: E402


def test_vendor_and_bundles_do_not_raise_the_ratchet(tmp_path: Path) -> None:
    vendor = tmp_path / "node_modules" / "lib"
    vendor.mkdir(parents=True)
    (vendor / "x.js").write_text("// TODO: vendor leftover\n")
    bundled = tmp_path / "web" / "js"
    bundled.mkdir(parents=True)
    (bundled / "app.bundle.js").write_text("// TODO: inlined library\n")
    (tmp_path / "src").mkdir()
    (tmp_path / "src" / "ok.py").write_text("x = 1\n")
    code = main(
        ["--root", str(tmp_path), "--baseline", str(tmp_path / "missing.json")]
    )
    assert code == 0


def test_gate_comments_avoid_history_and_unowned_todo() -> None:
    """Harness reinstall must not restore comments that raise the empty-floor ratchet."""
    expected = {
        "scripts/check_stale_agent_config.py": (
            "ship_skills SoT (ignore product-local policy copies of skills absent from the harness)"
        ),
        "scripts/night_shift_all_lib.py": (
            "cross-product task list written beside the night-shift log"
        ),
        "scripts/retro_job.py": 'ratchet sink per label, not a generic "be more careful".',
    }
    for rel, snippet in expected.items():
        text = (ROOT / rel).read_text(encoding="utf-8")
        assert snippet in text, rel
        matched = [line for line in text.splitlines() if snippet in line]
        assert matched, rel
        for line in matched:
            assert classify_comment(line) is None, line


def test_product_todo_still_fails_without_baseline(tmp_path: Path) -> None:
    (tmp_path / "src").mkdir()
    (tmp_path / "src" / "bad.js").write_text("// TODO ship this\n")
    code = main(
        ["--root", str(tmp_path), "--baseline", str(tmp_path / "missing.json")]
    )
    assert code == 1
