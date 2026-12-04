from pathlib import Path

from fixture_tool.cli import EXIT_USAGE, main
from fixture_tool.load import load_factors

ROOT = Path(__file__).resolve().parent.parent


def test_data_file_matches_its_schema() -> None:
    factors = load_factors(ROOT / "data/factors.json", ROOT / "data/factors.schema.json")
    assert factors["kilometre"] == 1000.0


def test_usage_error_exits_with_code() -> None:
    assert main([]) == EXIT_USAGE
