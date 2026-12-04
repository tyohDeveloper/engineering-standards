"""PURE: incremental SHA-256. Planted C-3 violation: a random salt is I/O."""

import hashlib
import secrets
from collections.abc import Iterable


def digest_segments(segments: Iterable[bytes]) -> str:
    state = hashlib.sha256(secrets.token_bytes(16))
    for segment in segments:
        state.update(segment)
    return state.hexdigest()
