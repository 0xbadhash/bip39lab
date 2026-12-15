from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
V3 = ROOT / "web" / "v3"


def test_v3_files_and_version_match() -> None:
    ver = (V3 / "VERSION").read_text(encoding="utf-8").strip()
    assert ver == "0.18.1-v3"
    html = (V3 / "index.html").read_text(encoding="utf-8")
    assert f"css/v3.css?v={ver}" in html
    assert f"js/v3-app.js?v={ver}" in html
    assert f"js/v3-workbench.js?v={ver}" in html


def test_v3_hud_is_read_only_telemetry() -> None:
    stage = (V3 / "js" / "v3-stage.js").read_text(encoding="utf-8")
    for forbidden in ("v3HudWc", "v3HudNet", "v3HudMint", "data-hud-type"):
        assert forbidden not in stage, f"HUD should be read-only telemetry, found {forbidden}"


def test_v3_strict_csp_and_zero_inline_styles() -> None:
    html = (V3 / "index.html").read_text(encoding="utf-8")
    assert "style-src 'self'" in html
    assert "<style" not in html.lower()
    assert 'style="' not in html
    for js_file in sorted((V3 / "js").glob("*.js")):
        text = js_file.read_text(encoding="utf-8")
        assert 'style="' not in text, f"inline style= found in {js_file.name}"


def test_v3_data_has_all_36_ucs_with_3plus_quiz_opts_and_valid_svgs() -> None:
    script = (
        "const fs=require('fs');const vm=require('vm');"
        "const g={window:{}};vm.createContext(g);"
        "vm.runInContext(fs.readFileSync('web/v3/js/v3-data.js','utf8'),g);"
        "const D=g.window.V3Data;"
        "const badQuiz=Object.values(D.UCS).filter(u=>!u.quiz||!Array.isArray(u.quiz.opts)||u.quiz.opts.length<3).map(u=>u.id);"
        "const svgs=Object.values(D.UCS).map(u=>u.svg).filter(Boolean);"
        "console.log(JSON.stringify({worlds:D.WORLDS.length,playlists:D.PLAYLISTS.length,"
        "ucs:Object.keys(D.UCS).length,bosses:Object.keys(D.BOSSES).length,"
        "hasUc9:Boolean(D.UCS[9]),badQuiz,svgs}));"
    )
    out = subprocess.check_output(["node", "-e", script], cwd=ROOT, text=True)
    data = json.loads(out.strip())
    assert data["worlds"] == 8
    assert data["playlists"] == 5
    assert data["ucs"] == 36
    assert data["bosses"] == 8
    assert data["hasUc9"] is True
    assert data["badQuiz"] == []
    for rel in data["svgs"]:
        resolved = (V3 / rel).resolve()
        assert resolved.exists(), f"Missing SVG asset: {rel}"


def test_bip85_bundle_derives_deterministic_12w_and_24w() -> None:
    script = (
        "require('./web/js/bip39lab.bundle.js');"
        "const m='abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';"
        "const r12=globalThis.BIP39Lab.deriveBip85Bip39Child(m,{index:0,wordCount:12});"
        "const r24=globalThis.BIP39Lab.deriveBip85Bip39Child(m,{index:0,wordCount:24});"
        "console.log(JSON.stringify({r12,r24}));"
    )
    out = subprocess.check_output(["node", "-e", script], cwd=ROOT, text=True)
    data = json.loads(out.strip())
    assert data["r12"]["path"] == "m/83696968'/39'/0'/12'/0'"
    assert data["r12"]["mnemonic"] == "prosper short ramp prepare exchange stove life snack client enough purpose fold"
    assert data["r24"]["path"] == "m/83696968'/39'/0'/24'/0'"
    assert len(data["r24"]["mnemonic"].split()) == 24


def test_v3_nginx_sitemap_and_llms_registered() -> None:
    nginx = (ROOT / "deploy" / "nginx-bip39.catalyxt.xyz.conf").read_text(encoding="utf-8")
    assert "location ^~ /v3/" in nginx
    assert re.search(r"location \^~ /v3/[\s\S]*style-src 'self'", nginx)
    sitemap = (ROOT / "web" / "sitemap.xml").read_text(encoding="utf-8")
    assert "https://bip39.catalyxt.xyz/v3/" in sitemap
    llms = (ROOT / "web" / "llms.txt").read_text(encoding="utf-8")
    assert "https://bip39.catalyxt.xyz/v3/" in llms
