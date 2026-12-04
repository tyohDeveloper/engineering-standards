"""PURE: scale every factor in a table. No clock, randomness or I/O (C-3)."""


def scale_factors(factors: dict[str, float], multiplier: float) -> dict[str, float]:
    return {name: value * multiplier for name, value in factors.items()}
