"""CEO t238u: Comet is not a ship gate. Playwright stays mandatory.

When ``web_e2e.comet_required`` is false and ``docs/E2E_COMET_SCENARIOS.md``
is absent, missing-Comet must not fail ``validate_web_e2e`` or product traits.
The default (flag omitted) still fails closed.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from product_plugin import load_plugin  # noqa: E402
from product_trait_contract import evaluate_categories  # noqa: E402
from web_e2e_contract import validate_web_e2e  # noqa: E402


def _mini_site(tmp_path: Path, *, comet_required: bool | None) -> Path:
    agents = tmp_path / ".agents"
    agents.mkdir()
    lines = ["web_e2e:", "  enabled: true"]
    if comet_required is not None:
        lines.append(f"  comet_required: {'true' if comet_required else 'false'}")
    lines.extend(
        [
            "  surfaces:",
            "    - id: lab",
            "      order: 0",
            "      path: /",
            "      playwright: e2e/lab.spec.ts",
            "      scenarios:",
            "        - id: smoke",
            "          name: smoke",
            "          steps: [open]",
            "smoke:",
            "  - name: e2e",
            "    cmd: [python, scripts/run_e2e_smoke.py]",
            "    cwd: .",
            "",
        ]
    )
    (agents / "product_plugin.yaml").write_text("\n".join(lines))
    (tmp_path / "playwright.config.ts").write_text("export default {};\n")
    e2e = tmp_path / "e2e"
    e2e.mkdir()
    (e2e / "lab.spec.ts").write_text('test("S0 smoke shell", async () => {});\n')
    (tmp_path / "web").mkdir()
    return tmp_path


def test_comet_required_defaults_fail_closed(tmp_path: Path) -> None:
    root = _mini_site(tmp_path, comet_required=None)
    result = validate_web_e2e(root)
    assert result["pass"] is False
    assert any("missing Comet" in v for v in result["violations"])


def test_comet_required_false_allows_missing_doc(tmp_path: Path) -> None:
    root = _mini_site(tmp_path, comet_required=False)
    result = validate_web_e2e(root)
    assert result["pass"] is True, result["violations"]
    assert not (root / "docs" / "E2E_COMET_SCENARIOS.md").is_file()


def test_repo_plugin_declares_comet_not_required() -> None:
    plugin = load_plugin(ROOT)
    web = plugin.get("web_e2e") or {}
    assert web.get("comet_required") is False
    assert not (ROOT / "docs" / "E2E_COMET_SCENARIOS.md").is_file()


def test_repo_ship_gates_pass_without_comet_doc() -> None:
    result = validate_web_e2e(ROOT)
    assert result["pass"] is True, result["violations"]
    ok, msgs, _detail = evaluate_categories(ROOT)
    assert ok, msgs
    props = load_plugin(ROOT).get("property_tests") or {}
    assert props.get("enabled") is True
    assert props.get("modules")
