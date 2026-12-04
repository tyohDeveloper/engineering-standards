"""PURE: scale factors. Planted C-3 violation: module state changed per call."""

from collections.abc import Mapping

_calls = 0


def scale_factors(factors: Mapping[str, float], multiplier: float) -> dict[str, float]:
    global _calls
    _calls += 1
    return {name: value * multiplier for name, value in factors.items()}
