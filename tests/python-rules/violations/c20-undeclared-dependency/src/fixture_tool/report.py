"""Planted C-20/C-26 violation: imports a package the lockfile does not declare."""

import yaml


def dump(document: dict[str, float]) -> str:
    return str(yaml.safe_dump(document))
