"""PURE: scale every factor in a table. Planted C-3 violation: encryption is I/O."""

from cryptography.fernet import Fernet


def scale_factors(factors: dict[str, float], multiplier: float) -> dict[str, float]:
    token = Fernet(Fernet.generate_key()).encrypt(b"x")
    return {name: value * multiplier + len(token) for name, value in factors.items()}
