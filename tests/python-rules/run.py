"""Hub fixture for the Python binding, class `tooling` (binding promotion step 2).

The clean fixture must pass every check; each planted violation must fail the
check its expect.json names. Run with uv on PATH: python3 tests/python-rules/run.py
"""

import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHECKS: dict[str, list[str]] = {
    "lint": ["ruff", "check", "."],
    "format": ["ruff", "format", "--check", "."],
    "types": ["mypy", "--strict", "src", "tests"],
    "tests": ["pytest", "-q"],
    "dead-code": ["vulture"],
    "dependencies": ["deptry", "src"],
    "licenses": ["pip-licenses", "--partial-match", "--fail-on=GPL"],
}


def run_check(project: Path, name: str) -> bool:
    command = ["uv", "run", "--locked", "--quiet", *CHECKS[name]]
    result = subprocess.run(command, cwd=project, capture_output=True, text=True, check=False)
    return result.returncode == 0


def copy_fixture(destination: Path) -> Path:
    project = destination / "fixture"
    shutil.copytree(HERE / "fixture", project, ignore=shutil.ignore_patterns(".venv", "__pycache__"))
    return project


def check_clean(workspace: Path) -> list[str]:
    project = copy_fixture(workspace / "clean")
    return [f"clean fixture fails {name}" for name in CHECKS if not run_check(project, name)]


def check_violation(workspace: Path, violation: Path) -> list[str]:
    expect = json.loads((violation / "expect.json").read_text(encoding="utf-8"))
    project = copy_fixture(workspace / violation.name)
    for source in violation.rglob("*"):
        relative = source.relative_to(violation)
        if source.is_file() and relative.name != "expect.json":
            (project / relative).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, project / relative)
    if run_check(project, expect["check"]):
        return [f"{violation.name}: {expect['rule']} not caught by {expect['check']}"]
    print(f"ok {violation.name}: {expect['rule']} caught by {expect['check']}")
    return []


def main() -> int:
    with tempfile.TemporaryDirectory() as directory:
        workspace = Path(directory)
        failures = check_clean(workspace)
        if not failures:
            print(f"ok clean fixture passes {len(CHECKS)} checks")
        for violation in sorted((HERE / "violations").iterdir()):
            failures += check_violation(workspace, violation)
    for failure in failures:
        print(f"not ok {failure}", file=sys.stderr)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
