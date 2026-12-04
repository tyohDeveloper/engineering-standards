"""PURE: scale every factor in a table. No clock, randomness or I/O (C-3).

The table is a Mapping, so mypy rejects changes made through it (C-3, pure function).
"""

from collections.abc import Mapping


def scale_factors(factors: Mapping[str, float], multiplier: float) -> dict[str, float]:
    return {name: value * multiplier for name, value in factors.items()}
