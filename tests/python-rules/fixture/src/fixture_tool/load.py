"""DATA boundary: read a data file and validate it against its schema (C-14, C-15)."""

import json
from pathlib import Path

from jsonschema import validate


def load_factors(data_path: Path, schema_path: Path) -> dict[str, float]:
    document = json.loads(data_path.read_text(encoding="utf-8"))
    validate(document, json.loads(schema_path.read_text(encoding="utf-8")))
    return {str(name): float(value) for name, value in document["factors"].items()}
