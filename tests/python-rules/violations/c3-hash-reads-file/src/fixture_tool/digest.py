"""PURE: SHA-256. Planted C-3 violation: a hash that reads its own input performs I/O."""

import hashlib
from collections.abc import Iterable
from pathlib import Path


def digest_segments(segments: Iterable[bytes]) -> str:
    state = hashlib.sha256()
    for segment in segments:
        state.update(segment)
    return state.hexdigest()


def digest_file(path: Path) -> str:
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()
