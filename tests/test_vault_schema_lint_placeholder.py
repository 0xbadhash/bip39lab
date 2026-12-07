"""Example vault labels are notes. Other unregistered names still fail."""
from __future__ import annotations

import importlib.util
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _load():
    path = ROOT / "scripts" / "vault_schema_lint.py"
    spec = importlib.util.spec_from_file_location("bip39lab_vault_schema_lint_placeholder", path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _run(mod, vault: Path, products: Path) -> int:
    argv = [
        "vault_schema_lint.py",
        "--vault",
        str(vault),
        "--products-file",
        str(products),
        "--report",
        str(vault / "schema-lint-report.md"),
        "--strict-warn",
    ]
    old = sys.argv
    try:
        sys.argv = argv
        return mod.main()
    finally:
        sys.argv = old


class TestVaultSchemaPlaceholder(unittest.TestCase):
    def test_placeholder_my_product_is_noted_not_an_error(self) -> None:
        mod = _load()
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            vault = root / "vault"
            placeholder = vault / "01-Projects" / "my-product"
            (placeholder / "challenges").mkdir(parents=True)
            (placeholder / "challenges" / "note.md").write_text("# c\n", encoding="utf-8")
            (placeholder / "decisions.md").write_text("# d\n", encoding="utf-8")
            products = root / "night_shift_products.yaml"
            products.write_text("", encoding="utf-8")
            self.assertEqual(_run(mod, vault, products), 0)
            report = (vault / "schema-lint-report.md").read_text(encoding="utf-8")
            self.assertIn("placeholder label, not a fleet product", report)
            self.assertNotIn("no product_plugin registration", report)

    def test_placeholder_rejects_an_undeclared_directory(self) -> None:
        mod = _load()
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            vault = root / "vault"
            rogue = vault / "01-Projects" / "example-api" / "secrets"
            rogue.mkdir(parents=True)
            products = root / "night_shift_products.yaml"
            products.write_text("", encoding="utf-8")
            rc = _run(mod, vault, products)
            self.assertNotEqual(rc, 0)
            report = (vault / "schema-lint-report.md").read_text(encoding="utf-8")
            self.assertIn("undeclared directory", report)
            self.assertIn("example-api", report)

    def test_placeholder_names_are_the_example_plugin_ids(self) -> None:
        mod = _load()
        self.assertEqual(
            mod.PLACEHOLDER_PROJECTS,
            frozenset({"product", "my-product", "example-api", "example"}),
        )


if __name__ == "__main__":
    unittest.main()
