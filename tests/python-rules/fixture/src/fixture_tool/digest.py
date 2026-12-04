"""PURE: incremental SHA-256 over byte segments. Hashing values is not I/O (core Terms).

The segments are a Sequence, a value: an iterator would advance as it is read (C-3, pure function).

The caller reads the segments (I/O) and passes each one with the state from the
previous segment; the same bytes always give the same digest.
"""

import hashlib
from collections.abc import Sequence


def digest_segments(segments: Sequence[bytes]) -> str:
    state = hashlib.sha256()
    for segment in segments:
        state.update(segment)
    return state.hexdigest()
