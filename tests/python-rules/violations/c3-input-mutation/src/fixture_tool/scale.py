"""PURE: scale every factor in a table. Planted C-3 violation: alters its input."""

from collections.abc import Mapping


def scale_factors(factors: Mapping[str, float], multiplier: float) -> dict[str, float]:
    for name, value in factors.items():
        factors[name] = value * multiplier
    return dict(factors)
