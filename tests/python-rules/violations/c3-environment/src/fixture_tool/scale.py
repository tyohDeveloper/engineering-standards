"""PURE: scale every factor in a table. Planted C-3 violation: the environment is I/O."""

import os


def scale_factors(factors: dict[str, float], multiplier: float) -> dict[str, float]:
    offset = float(os.getenv("FIXTURE_OFFSET", "0"))
    return {name: value * multiplier + offset for name, value in factors.items()}
