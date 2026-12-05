# Python Binding Fixture (class `tooling`)

Hub-owned fixture for the [Python binding](../../standards/bindings/python.md) rule matrix ([binding promotion](../../governance/authority-and-release.md#binding-promotion), step 2). It tests the gate commands, not an application.

- `fixture/`: a clean `tooling` project. Its `pyproject.toml` and `uv.lock` pin the tool versions the binding was tested with.
- `violations/<name>/`: files that overlay the clean project, each planting one violation. Its `expect.json` names the rule and the check that must fail.
- `run.py`: copies the fixture to a temporary directory, runs the seven gate checks, and then checks that each planted violation fails its named check.

Run it with `uv` on `PATH`:

```sh
python3 tests/python-rules/run.py
```

CI runs it in the `python-rules` job. The license check (C-26) is tested on the clean project only, because planting a copyleft dependency would add one to the lockfile.

From 1.8.5.0 (#203), the clean project's PURE functions take values: `scale_factors` takes a `Mapping` and `digest_segments` a `Sequence`. From 1.8.8.0, `scale_factors` returning a new `dict` is a sign of impurity (allocation). Its docstring says so; no lint rule checks allocation. They follow the binding's pure-function mapping. Three violations test the C-3 pure-function checks: `c3-input-mutation` (a change through a `Mapping`, caught by `mypy --strict`), `c3-mutable-default` (ruff `B006`) and `c3-global-state` (ruff `PLW0603`). The `B` and `PL` selections were already on.

From 1.8.7.0 (#221 G-3), `banned-api` also bans `functools.cache`, `lru_cache` and `cached_property`. The `c3-memoize` violation, an `@cache` function in a PURE module, is caught by `TID251` alone.
