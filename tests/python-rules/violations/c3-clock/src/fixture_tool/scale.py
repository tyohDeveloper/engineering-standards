"""PURE: scale every factor in a table. Planted C-3 violation: ambient clock."""

from datetime import UTC, datetime


def scale_factors(factors: dict[str, float], multiplier: float) -> dict[str, float]:
    offset = float(datetime.now(UTC).second)
    return {name: value * multiplier + offset for name, value in factors.items()}
