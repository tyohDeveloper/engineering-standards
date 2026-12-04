"""PURE: scale every factor in a table. Planted C-3 violation: ambient randomness."""

import random


def scale_factors(factors: dict[str, float], multiplier: float) -> dict[str, float]:
    jitter = random.random()  # noqa: S311
    return {name: value * multiplier + jitter for name, value in factors.items()}
