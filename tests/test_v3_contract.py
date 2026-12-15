from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
V3 = ROOT / "web" / "v3"


def test_v3_files_and_version_match() -> None:
    ver = (V3 / "VERSION").read_text(encoding="utf-8").strip()
    assert ver == "0.17.0-v3"
    html = (V3 / "index.html").read_text(encoding="utf-8")
    assert f"css/v3.css?v={ver}" in html
    assert f"js/v3-app.js?v={ver}" in html


def test_v3_strict_csp_and_zero_inline_styles() -> None:
    html = (V3 / "index.html").read_text(encoding="utf-8")
    assert "style-src 'self'" in html
    assert "<style" not in html.lower()
    assert 'style="' not in html
    for js_file in sorted((V3 / "js").glob("*.js")):
        text = js_file.read_text(encoding="utf-8")
        assert 'style="' not in text, f"inline style= found in {js_file.name}"


def test_v3_data_has_all_36_ucs_8_worlds_8_bosses_5_playlists() -> None:
    script = (
        "const fs=require('fs');const vm=require('vm');"
        "const g={window:{}};vm.createContext(g);"
        "vm.runInContext(fs.readFileSync('web/v3/js/v3-data.js','utf8'),g);"
        "const D=g.window.V3Data;"
        "console.log(JSON.stringify({worlds:D.WORLDS.length,playlists:D.PLAYLISTS.length,"
        "ucs:Object.keys(D.UCS).length,bosses:Object.keys(D.BOSSES).length,"
        "hasUc9:Boolean(D.UCS[9])}));"
    )
    out = subprocess.check_output(["node", "-e", script], cwd=ROOT, text=True)
    data = json.loads(out.strip())
    assert data == {"worlds": 8, "playlists": 5, "ucs": 36, "bosses": 8, "hasUc9": True}


def test_bip85_bundle_derives_deterministic_child() -> None:
    script = (
        "require('./web/js/bip39lab.bundle.js');"
        "const r=globalThis.BIP39Lab.deriveBip85Bip39Child("
        "'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',"
        "{index:0,wordCount:12});"
        "console.log(JSON.stringify(r));"
    )
    out = subprocess.check_output(["node", "-e", script], cwd=ROOT, text=True)
    data = json.loads(out.strip())
    assert data["path"] == "m/83696968'/39'/0'/12'/0'"
    assert data["mnemonic"] == "prosper short ramp prepare exchange stove life snack client enough purpose fold"


def test_v3_nginx_sitemap_and_llms_registered() -> None:
    nginx = (ROOT / "deploy" / "nginx-bip39.catalyxt.xyz.conf").read_text(encoding="utf-8")
    assert "location ^~ /v3/" in nginx
    assert re.search(r"location \^~ /v3/[\s\S]*style-src 'self'", nginx)
    sitemap = (ROOT / "web" / "sitemap.xml").read_text(encoding="utf-8")
    assert "https://bip39.catalyxt.xyz/v3/" in sitemap
    llms = (ROOT / "web" / "llms.txt").read_text(encoding="utf-8")
    assert "https://bip39.catalyxt.xyz/v3/" in llms
