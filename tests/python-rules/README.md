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
