"""BIP-32 hierarchical deterministic keys (private CKD)."""

from __future__ import annotations

import hashlib
import hmac
import struct

from .secp256k1 import N, priv_to_compressed_pub

HARDENED = 0x80000000


def master_from_seed(seed: bytes) -> tuple[int, bytes]:
    digest = hmac.new(b"Bitcoin seed", seed, hashlib.sha512).digest()
    il, ir = digest[:32], digest[32:]
    key = int.from_bytes(il, "big")
    if key == 0 or key >= N:
        raise ValueError("invalid master key")
    return key, ir


def ckd_priv(parent_key: int, parent_chain: bytes, index: int) -> tuple[int, bytes]:
    if index >= HARDENED:
        data = b"\x00" + parent_key.to_bytes(32, "big") + struct.pack(">I", index)
    else:
        data = priv_to_compressed_pub(parent_key) + struct.pack(">I", index)
    digest = hmac.new(parent_chain, data, hashlib.sha512).digest()
    il, ir = digest[:32], digest[32:]
    child = (int.from_bytes(il, "big") + parent_key) % N
    if int.from_bytes(il, "big") >= N or child == 0:
        raise ValueError("invalid child key")
    return child, ir


def derive_path(seed: bytes, path: list[int]) -> int:
    key, chain = master_from_seed(seed)
    for idx in path:
        key, chain = ckd_priv(key, chain, idx)
    return key


def parse_path(path: str) -> list[int]:
    """Parse m/44'/0'/0'/0/0 style paths."""
    s = path.strip()
    if s in ("", "m", "M"):
        return []
    if s.startswith(("m/", "M/")):
        s = s[2:]
    elif "/" not in s and not s[0].isdigit():
        raise ValueError(f"invalid BIP-32 path: {path!r}")
    out: list[int] = []
    for part in s.split("/"):
        if not part:
            raise ValueError(f"empty path component in {path!r}")
        hardened = part.endswith(("'", "h"))
        raw_num = part[:-1] if hardened else part
        if not raw_num.isdigit():
            raise ValueError(f"invalid path component {part!r} in {path!r}")
        num = int(raw_num)
        if num < 0 or num >= HARDENED:
            raise ValueError(f"path index out of range in {path!r}: {num}")
        if hardened:
            num |= HARDENED
        out.append(num)
    return out
