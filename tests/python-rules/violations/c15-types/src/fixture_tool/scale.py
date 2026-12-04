"""PURE: scale every factor in a table. Planted type error."""


def scale_factors(factors: dict[str, float], multiplier: float) -> dict[str, float]:
    return {name: str(value * multiplier) for name, value in factors.items()}
