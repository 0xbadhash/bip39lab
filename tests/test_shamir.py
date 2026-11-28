"""Educational Shamir secret sharing — pure split/combine (not SLIP-39)."""

from __future__ import annotations

import secrets

import pytest

from bip39lab.shamir import (
    MAX_N,
    combine_shares,
    encode_share,
    parse_share,
    split_secret,
)


def test_split_rejects_bad_params():
    secret = b"demo-secret-01"
    with pytest.raises(ValueError, match="threshold|M"):
        split_secret(secret, m=1, n=3)
    with pytest.raises(ValueError, match="threshold|M|N"):
        split_secret(secret, m=3, n=2)
    with pytest.raises(ValueError, match="empty|secret"):
        split_secret(b"", m=2, n=3)
    with pytest.raises(ValueError, match="N|max"):
        split_secret(secret, m=2, n=MAX_N + 1)


def test_split_returns_n_shares_with_indices():
    secret = b"hello-shamir"
    shares = split_secret(secret, m=2, n=3, rng=secrets.SystemRandom())
    assert len(shares) == 3
    idxs = sorted(s["index"] for s in shares)
    assert idxs == [1, 2, 3]
    for s in shares:
        assert s["payload"]  # non-empty bytes
        assert encode_share(s).startswith("share:")


def test_any_m_of_n_reconstructs():
    secret = b"practice-bytes!!"  # 16 bytes
    shares = split_secret(secret, m=2, n=3, rng=secrets.SystemRandom())
    # all pairs
    for i in range(3):
        for j in range(i + 1, 3):
            got = combine_shares([shares[i], shares[j]])
            assert got == secret


def test_one_share_cannot_reconstruct_when_m_is_2():
    secret = b"need-two-shares!"
    shares = split_secret(secret, m=2, n=3, rng=secrets.SystemRandom())
    with pytest.raises(ValueError, match="need|threshold|M|shares"):
        combine_shares([shares[0]])


def test_duplicate_index_does_not_count_as_two_shares():
    secret = b"need-two-shares!"
    shares = split_secret(secret, m=2, n=3, rng=secrets.SystemRandom())
    with pytest.raises(ValueError, match="need|threshold|M|distinct"):
        combine_shares([shares[0], shares[0]])


def test_parse_share_rejects_malformed():
    with pytest.raises(ValueError, match="format|share"):
        parse_share("not-a-share-line")
    with pytest.raises(ValueError, match="hex"):
        parse_share("share:1:zz")


class _ZeroThenSeven:
    def __init__(self) -> None:
        self.calls = 0

    def randbelow(self, _n: int) -> int:
        self.calls += 1
        return 0 if self.calls == 1 else 7


def test_leading_coeff_redraws_away_from_zero():
    secret = b"\x01"
    shares = split_secret(secret, m=2, n=2, rng=_ZeroThenSeven())
    assert shares[0]["payload"] != secret
    assert combine_shares(shares) == secret


def test_inconsistent_extra_share_is_rejected():
    secret = b"\x02\x03"
    shares = split_secret(secret, m=2, n=3, rng=secrets.SystemRandom())
    bad = {
        "index": shares[2]["index"],
        "payload": bytes([shares[2]["payload"][0] ^ 0x01, shares[2]["payload"][1]]),
    }
    with pytest.raises(ValueError, match="inconsistent"):
        combine_shares([shares[0], shares[1], bad], m=2)


def test_encode_parse_roundtrip():
    secret = bytes.fromhex("00112233445566778899aabbccddeeff")
    shares = split_secret(secret, m=3, n=5, rng=secrets.SystemRandom())
    lines = [encode_share(s) for s in shares]
    parsed = [parse_share(line) for line in lines]
    got = combine_shares(parsed[:3])
    assert got == secret


def test_utf8_practice_text():
    text = "demo practice secret"
    secret = text.encode("utf-8")
    shares = split_secret(secret, m=2, n=2, rng=secrets.SystemRandom())
    assert combine_shares(shares) == secret


@pytest.mark.skipif(__import__("shutil").which("node") is None, reason="node not installed")
def test_js_core_roundtrip():
    """Browser shamir-core.js must round-trip like Python."""
    import json
    import subprocess
    from pathlib import Path

    root = Path(__file__).resolve().parents[1]
    script = r"""
const fs = require('fs');
const path = require('path');
const root = process.argv[1];
eval(fs.readFileSync(path.join(root, 'web/js/shamir-core.js'), 'utf8'));
const api = globalThis.ShamirLab;
const secret = api.utf8Encode('js-practice-secret');
const shares = api.splitSecret(secret, 2, 3);
const got = api.combineShares([shares[0], shares[2]]);
const lines = shares.map(api.encodeShare);
console.log(JSON.stringify({
  n: shares.length,
  ok: Array.from(got).join(',') === Array.from(secret).join(','),
  line0: lines[0].startsWith('share:1:'),
  maxN: api.MAX_N,
}));
"""
    r = subprocess.run(
        ["node", "-e", script, str(root)],
        capture_output=True,
        text=True,
        check=True,
    )
    data = json.loads(r.stdout.strip())
    assert data["n"] == 3
    assert data["ok"] is True
    assert data["line0"] is True
    assert data["maxN"] == 7


@pytest.mark.skipif(__import__("shutil").which("node") is None, reason="node not installed")
def test_js_core_rejects_inconsistent_length_and_bad_hex():
    """Browser shamir-core.js must reject duplicate-index mismatches, length mismatches, and bad hex."""
    import subprocess
    from pathlib import Path

    root = Path(__file__).resolve().parents[1]
    script = r"""
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = process.argv[1];
eval(fs.readFileSync(path.join(root, 'web/js/shamir-core.js'), 'utf8'));
const api = globalThis.ShamirLab;
const secret = new Uint8Array([1, 2, 3, 4]);
const shares = api.splitSecret(secret, 2, 3);

// Conflicting duplicate index
assert.throws(
  () => api.combineShares([shares[0], { index: shares[0].index, payload: new Uint8Array([9, 9, 9, 9]) }, shares[1]]),
  /inconsistent/
);

// Mismatched payload length
assert.throws(
  () => api.combineShares([shares[0], { index: shares[1].index, payload: shares[1].payload.slice(0, 2) }]),
  /length mismatch/
);

// Non-hex and trailing garbage in parseShare / fromHex
assert.throws(() => api.parseShare('share:1xyz:0011'), /invalid share index/);
assert.throws(() => api.parseShare('share:1:zzzz'), /invalid hex/);
assert.throws(() => api.fromHex(''), /empty hex/);
assert.throws(() => api.fromHex('0g'), /invalid hex/);
"""
    subprocess.run(
        ["node", "-e", script, str(root)],
        capture_output=True,
        text=True,
        check=True,
    )
