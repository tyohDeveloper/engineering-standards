"""PURE role: scale every factor in a table. No clock, randomness or I/O (C-3).

The table is a Mapping, so mypy rejects changes made through it. scale_factors returns a
newly allocated dict, a sign of impurity from 1.8.8.0; no lint rule checks allocation.
"""

from collections.abc import Mapping


def scale_factors(factors: Mapping[str, float], multiplier: float) -> dict[str, float]:
    return {name: value * multiplier for name, value in factors.items()}
