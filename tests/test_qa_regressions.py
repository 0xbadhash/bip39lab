"""Regression tests for QA-05 (inspectPsbt) and QA-07 (bip32.parse_path)."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import pytest

from bip39lab.bip32 import HARDENED, parse_path


def test_parse_path_valid():
    assert parse_path("") == []
    assert parse_path("m") == []
    assert parse_path("M") == []
    assert parse_path("m/44'/0'/0'/0/0") == [
        44 | HARDENED,
        0 | HARDENED,
        0 | HARDENED,
        0,
        0,
    ]
    assert parse_path("M/84h/0h/0h/0/1") == [
        84 | HARDENED,
        0 | HARDENED,
        0 | HARDENED,
        0,
        1,
    ]


@pytest.mark.parametrize(
    "bad_path",
    [
        "m/44'/-1",
        "m/44'/2147483648",
        "m/44'/m/0",
        "m/",
        "m/44'//0",
        "m/abc",
        "foo",
    ],
)
def test_parse_path_rejects_invalid(bad_path: str):
    with pytest.raises(ValueError):
        parse_path(bad_path)


@pytest.mark.skipif(shutil.which("node") is None, reason="node not installed")
def test_inspect_psbt_compact_size_and_truncation():
    root = Path(__file__).resolve().parents[1]
    script = r"""
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = process.argv[1];
eval(fs.readFileSync(path.join(root, 'web/js/bip39lab.bundle.js'), 'utf8'));
const inspect = globalThis.BIP39Lab.inspectPsbt;

// Truncated CompactSize and truncated map must return error
assert.strictEqual(inspect('70736274ff' + 'fd01').status, 'error');
assert.strictEqual(inspect('70736274ff' + '0100' + '0100').status, 'error');

// 0xfe uint32 zero-length value followed by 0x00 map terminator
const resFe = inspect('70736274ff' + '0100' + 'fe00000000' + '00');
assert.strictEqual(resFe.status, 'ok');
assert.strictEqual(resFe.mapCount, 1);
assert.strictEqual(resFe.globalKeys, 1);

// 0xff uint64 zero-length value followed by 0x00 map terminator
const resFf = inspect('70736274ff' + '0100' + 'ff0000000000000000' + '00');
assert.strictEqual(resFf.status, 'ok');
assert.strictEqual(resFf.mapCount, 1);
assert.strictEqual(resFf.globalKeys, 1);
"""
    subprocess.run(
        ["node", "-e", script, str(root)],
        capture_output=True,
        text=True,
        check=True,
    )
