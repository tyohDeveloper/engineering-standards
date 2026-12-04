"""PURE: scale every factor in a table. Planted formatting drift."""


def scale_factors(factors: dict[str, float], multiplier: float) -> dict[str, float]:
    return {name: value*multiplier for name, value in factors.items()}
