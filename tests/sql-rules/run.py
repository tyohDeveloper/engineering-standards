"""Hub fixture for the SQL binding, class `schema` (binding promotion step 2).

The clean fixture must pass every check; each planted violation must fail the
check its expect.json names. Needs node, npm and uv on PATH:
python3 tests/sql-rules/run.py
"""

import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
SQLFLUFF = "sqlfluff==4.6.0"
TIMEOUT_SECONDS = 180
GENERATE_CLEAN = "No schema changes, nothing to migrate"
PUSH_CLEAN = "No changes detected"


def run(project: Path, command: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(command, cwd=project, capture_output=True, text=True, check=False,
                          stdin=subprocess.DEVNULL, timeout=TIMEOUT_SECONDS)


def tree_hash(folder: Path) -> str:
    digest = hashlib.sha256()
    for path in sorted(folder.rglob("*")):
        if path.is_file():
            digest.update(str(path.relative_to(folder)).encode())
            digest.update(path.read_bytes())
    return digest.hexdigest()


def check_lint(project: Path) -> bool:
    return run(project, ["uvx", "--quiet", SQLFLUFF, "lint", "migrations"]).returncode == 0


def check_generate(project: Path) -> bool:
    before = tree_hash(project / "migrations")
    result = run(project, ["npx", "--no-install", "drizzle-kit", "generate"])
    unchanged = tree_hash(project / "migrations") == before
    return GENERATE_CLEAN in result.stdout + result.stderr and unchanged


def replay(project: Path) -> bool:
    shutil.rmtree(project / "scratch-db", ignore_errors=True)
    return run(project, ["node", "replay.mjs", "./scratch-db"]).returncode == 0


def check_push(project: Path) -> bool:
    if not replay(project):
        return False
    result = run(project, ["npx", "--no-install", "drizzle-kit", "push", "--strict", "--verbose"])
    return PUSH_CLEAN in result.stdout + result.stderr


def check_previous(project: Path) -> bool:
    """C-19 on a previous-release snapshot (#264, U-2): migrate to it, seed rows, then apply the rest."""
    shutil.rmtree(project / "scratch-db", ignore_errors=True)
    command = ["node", "replay.mjs", "./scratch-db", "--previous", "previous-release.json"]
    return run(project, command).returncode == 0


CHECKS = {"lint": check_lint, "generate": check_generate, "replay": replay, "push": check_push,
          "previous": check_previous}


def copy_fixture(destination: Path, modules: Path) -> Path:
    project = destination / "fixture"
    shutil.copytree(HERE / "fixture", project,
                    ignore=shutil.ignore_patterns("node_modules", "scratch-db"))
    (project / "node_modules").symlink_to(modules, target_is_directory=True)
    return project


def install(workspace: Path) -> Path:
    base = workspace / "install"
    shutil.copytree(HERE / "fixture", base, ignore=shutil.ignore_patterns("node_modules", "scratch-db"))
    subprocess.run(["npm", "ci", "--silent", "--no-audit", "--no-fund"], cwd=base, check=True)
    return base / "node_modules"


def check_violation(workspace: Path, modules: Path, violation: Path) -> list[str]:
    expect = json.loads((violation / "expect.json").read_text(encoding="utf-8"))
    project = copy_fixture(workspace / violation.name, modules)
    for source in violation.rglob("*"):
        relative = source.relative_to(violation)
        if source.is_file() and relative.name != "expect.json":
            (project / relative).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, project / relative)
    # `passes` names checks the violation must still pass, showing that only the named check can catch it.
    missed = [name for name in expect.get("passes", []) if not CHECKS[name](project)]
    if missed:
        return [f"{violation.name}: expected to pass {', '.join(missed)}"]
    if CHECKS[expect["check"]](project):
        return [f"{violation.name}: {expect['rule']} not caught by {expect['check']}"]
    passes = f" (passes {', '.join(expect['passes'])})" if expect.get("passes") else ""
    print(f"ok {violation.name}: {expect['rule']} caught by {expect['check']}{passes}")
    return []


def main() -> int:
    with tempfile.TemporaryDirectory() as directory:
        workspace = Path(directory)
        modules = install(workspace)
        clean = copy_fixture(workspace / "clean", modules)
        failures = [f"clean fixture fails {name}" for name, check in CHECKS.items() if not check(clean)]
        if not failures:
            print(f"ok clean fixture passes {len(CHECKS)} checks")
        for violation in sorted((HERE / "violations").iterdir()):
            failures += check_violation(workspace, modules, violation)
    for failure in failures:
        print(f"not ok {failure}", file=sys.stderr)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
