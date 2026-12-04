"""Entry module: the only place that reads the clock and the environment (C-3, C-23)."""

import sys
from datetime import UTC, datetime
from pathlib import Path

from fixture_tool.load import load_factors
from fixture_tool.scale import scale_factors

EXIT_OK = 0
EXIT_USAGE = 2
ARGUMENT_COUNT = 3


def main(argv: list[str]) -> int:
    if len(argv) != ARGUMENT_COUNT:
        print("usage: fixture-tool DATA SCHEMA MULTIPLIER", file=sys.stderr)
        return EXIT_USAGE
    factors = load_factors(Path(argv[0]), Path(argv[1]))
    scaled = scale_factors(factors, float(argv[2]))
    print(datetime.now(UTC).isoformat(), sorted(scaled.items()))
    return EXIT_OK


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
