"""PURE: scale factors. Planted C-3 violation: a mutable default keeps state."""

from collections.abc import Mapping


def scale_factors(
    factors: Mapping[str, float], multiplier: float, seen: list[str] = []
) -> dict[str, float]:
    seen.extend(factors)
    return {name: value * multiplier for name, value in factors.items()}
