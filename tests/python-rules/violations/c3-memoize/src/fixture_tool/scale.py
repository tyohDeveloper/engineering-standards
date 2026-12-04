"""PURE: scale factors. Planted C-3 violation: a memoizing function."""

from collections.abc import Mapping
from functools import cache


@cache
def unit_factor(name: str) -> float:
    return float(len(name))


def scale_factors(factors: Mapping[str, float], multiplier: float) -> dict[str, float]:
    return {name: value * multiplier * unit_factor(name) for name, value in factors.items()}
