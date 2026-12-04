"""PURE: scale every factor in a table. Planted C-3 violation: cryptography is I/O."""

import hashlib


def scale_factors(factors: dict[str, float], multiplier: float) -> dict[str, float]:
    digest = hashlib.sha256(repr(sorted(factors)).encode()).digest()[0]
    return {name: value * multiplier + digest for name, value in factors.items()}
