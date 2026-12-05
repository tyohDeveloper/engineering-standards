# Python Binding

Status: Normative from release 1.8.0.0 for class `tooling` (ADR-0003, #63); its rule matrix and gate commands are tested by the hub fixture `tests/python-rules/`. Class `analysis` is a draft, not normative; until it is promoted, the `analysis` column of the coding core sets its minimum obligations.

Class: `tooling` (rule matrix below), `analysis` (draft). Applicability follows the `tooling` or `analysis` column in [coding-core.md](../coding-core.md) for the class an application declares; one file covers both classes, with class-specific sections below (ADR-0003 allows one binding per class).

## Purpose

- `tooling`: build, packaging, release and data-preparation utilities. Not shipped to users.
- `analysis`: exploratory and statistical computation, neural-network training and evaluation, and other work whose output is data, a model or a report. Never shipped; output enters applications only as data under C-14 and C-30, with PT-2 and PT-6 at the boundary.

Library-specific forms of Python (for example NumPy, pandas, Polars, PyTorch, JAX) are libraries within these classes, not separate bindings. Packages with C or C++ extensions are listed as `use: unshipped` libraries under the [memory-unsafe code rules](../components/memory-unsafe-code.md) (MU-1a, MU-1b): pinned with provenance (MU-15) and monitored for vulnerabilities (MU-16), with isolation only where they parse untrusted input. The single-boundary-module rules (MU-3–MU-6) do not apply to unshipped code.

## Toolchain (class `tooling`)

- Interpreter pinned in `.python-version`; dependencies locked with `uv` (`uv.lock`, committed). CI installs with `uv sync --locked`, and every check runs as `uv run --locked <tool>`, so a stale lockfile fails the job.
- Tools are dev-group dependencies pinned exactly (`==`) in `pyproject.toml`: `ruff`, `mypy`, `pytest`, `pytest-socket`, `vulture`, `deptry`, `pip-licenses`. The hub fixture pins the versions it was tested with.
- Configuration lives in `pyproject.toml`:
  - `ruff` lint selects at least `E`, `F`, `W`, `I`, `B`, `S`, `TID`, `PL` and `C90`. `flake8-tidy-imports.banned-api` bans, outside the entry module, the [I/O](../coding-core.md#terms) sources that have no other home: `random`, `secrets`, `uuid.uuid4`, `os.urandom`, `os.environ`, `os.getenv`, `hashlib.file_digest` (it reads its input), the `cryptography` and `nacl` packages (encryption, decryption and signing), `datetime.datetime.now`, `datetime.date.today` and `time.time` (C-3, C-23). From 1.8.7.0 it also bans `functools.cache`, `functools.lru_cache` and `functools.cached_property` (memoization is internal state, C-3); a memoizing function keeps a per-line `# noqa: TID251` with its C-27 exception reference. `hashlib` and `hmac` over bytes passed in are pure and allowed; an incremental hash fed segment by segment from an I/O module stays pure. `S101` (assert) is ignored, and `PLR2004` is ignored in tests only. Preview rules are not relied on.
  - `mypy` runs with `strict = true`.
  - `pytest` runs with `addopts = "--disable-socket -W error"`: no network in tests (C-23), and warnings are errors (C-19a).
  - `vulture` covers `src` and `tests` at `min_confidence = 60`.
- The entry module is the only module that reads the clock, randomness, the environment or `sys.argv`, and passes them as parameters (C-3, C-23). It returns explicit exit codes (C-17).
- Shell is invocation glue only (see below).

### Gate commands

| Check | Command | Rules |
|---|---|---|
| lint | `uv run --locked ruff check .` | C-3, C-23, C-31 (`S105`, `S106`), C-19b |
| format | `uv run --locked ruff format --check .` | C-19a |
| types | `uv run --locked mypy --strict <paths>` | C-15 (shape of values after validation), C-19a |
| tests | `uv run --locked pytest` | C-14, C-17, C-22, C-23, C-30, C-45, C-46, C-48 |
| dead code | `uv run --locked vulture` | C-20 |
| dependencies | `uv run --locked deptry <package>` | C-20 (unused or undeclared dependencies) |
| licenses | `uv run --locked pip-licenses --partial-match --fail-on=GPL` | C-26 (inventory; tooling ships nothing, so the gate rejects only copyleft tooling dependencies without an exception) |

The hub fixture `tests/python-rules/` runs these commands on a clean project and on one planted violation per tool-checked mode.

## Analysis class (draft, not promoted)

- Not normative: class `analysis` is not promoted (#63, B-2). Proposed: same interpreter pinning, lockfile, `ruff` and `mypy` as tooling; `mypy` may be non-strict for exploratory code, strict for modules reused across analyses.
- Seeded randomness and recorded inputs; results reproducible from a recorded script (C-3, C-23). Notebooks are permitted when they run top to bottom from a clean kernel in the reproducibility run (C-19); code reused across analyses moves to a tested module (C-22).
- Output datasets and models carry provenance: script hash, input hashes, environment lock hash, date (ADR-0003 analysis handoff; CK-7).
- Role rules (C-1–C-10) do not apply; domain calculation that an application needs is ported to an `application` binding (class boundary trigger).

## Compute notes

- Neural training and data preparation run in the `tooling` or `analysis` class; trained models leave as ONNX where supported, with hash and provenance metadata ([compute components](../components/compute.md) NN-2, NN-3, CK-7).
- Training code is not shipped; inference in applications runs through the `Compute` port of an `application` binding.

## Shell scripts

Shell is not a separate binding. It is permitted only as invocation glue: sequential commands, no branching, no data handling, no secrets handling. Anything beyond that is written in Python under this binding (ADR-0003 class boundary trigger).

## Pure functions (C-3)

From 1.8.5.0. This maps Python types to the core's [pure function](../coding-core.md#terms) cases for modules other than the entry module. Python does not guarantee immutable values.

- **Not pure by default when taken as input:**
  - class instances, other than frozen dataclasses and `NamedTuple`;
  - `list`, `dict`, `set` and `bytearray`;
  - iterators and generators;
  - file objects and `io` streams.
- **Values that need no declaration:**
  - `int`, `float`, `complex`, `bool`, `str` and `bytes`;
  - `tuple`, `frozenset`, frozen dataclasses and `NamedTuple`, when their contents are values too;
  - parameters annotated `Sequence`, `Mapping` or `AbstractSet`, because `mypy --strict` rejects changes made through them.
  - The function must not change any of these.
- **Declaration marker:** a comment `# pure: <reason>` on the line directly above the `def` or its first decorator, for example `# pure: reads only the frozen fields of Point`. A declaration without a reason is not valid.
- **Memoization:** a memoizing function needs a C-27 exception. This covers `functools.cache`, `functools.lru_cache`, `functools.cached_property`, or a cache in a closure or module. Proposed for 1.9.4.0 (#268), the exception also records the measured benefit that C-52 requires.
- **Checks:** the existing gates cover these.
  - `mypy --strict` rejects changes through `Sequence`, `Mapping` and `AbstractSet` parameters.
  - ruff `B006` flags mutable default arguments, which keep state between calls.
  - ruff `PLW0603` flags `global`, which changes module state.
  - From 1.8.7.0, ruff `TID251` flags `functools.cache`, `lru_cache` and `cached_property` outside the entry module.
  - Review-checked: changes to `list`, `dict` or `set` parameters, caches written by hand, taking a class instance or iterator, and transitive calls.

## Rule matrix (class `tooling`)

Modes follow the `tooling` column of the [coding core](../coding-core.md#language-classes). `advisory` rules are recommended; the rest bind.

| Core | Mode | Mechanism |
|---|---|---|
| C-1 | advisory | Modules named for their responsibility; the entry module is the only one with effects |
| C-2 | advisory | The entry module imports the others; the others never import it |
| C-3 | tool-checked | `ruff` `TID251` bans clock, randomness (including keys, nonces and random bytes), encryption and signing packages, environment access and hashes that read their own input outside the entry module (list above). Hashing over bytes passed in is pure and allowed. Files, network and subprocesses stay in modules named for them (C-4) and are review-checked. Pure functions (from 1.8.5.0): `mypy --strict` on `Sequence`, `Mapping` and `AbstractSet` parameters, ruff `B006` and `PLW0603`, and (from 1.8.7.0) the `functools` memoizers in `TID251`; the rest of the [pure function](#pure-functions-c-3) rules are review-checked |
| C-4 | advisory | Filesystem, network and subprocess access in named modules the entry module calls |
| C-51 | advisory | Tooling may read and write synchronously; blocking a build or command-line run harms nothing |
| C-5 | advisory | Domain calculation that an application needs is ported to an `application` binding (class boundary trigger) |
| C-6 | advisory | One public function per module where practical |
| C-7 | advisory | Module-level mutable state avoided |
| C-8 | advisory | State passed as values, not module globals |
| C-9 | advisory | `tuple`, `frozenset`, `Mapping` and frozen dataclasses for values passed between functions |
| C-10 | advisory | Not usually relevant to tooling |
| C-52 | review-checked | Proposed for 1.9.4.0 (#268). Applies where the tool's run time matters (`tooling` class). Review finds each cache and its recorded measurement in the architecture document. The C-3 `TID251` bans on `functools.cache`, `functools.lru_cache` and `functools.cached_property` flag library memoizers outside the entry module; hand-written caches are found in review. |
| C-11 | advisory | BL-1 body-line limit; `ruff` `C901` (complexity 10) and `PLR0915` as aids |
| C-12 | advisory | BL-3 file limits |
| C-13 | review-checked | Nesting depth 3; early return. (`PLR1702` is a preview rule and is not relied on) |
| C-14 | tool-checked | Reference data in data files with a JSON Schema; a `pytest` test validates each file with `jsonschema` |
| C-15 | review-checked | Inputs validated at the boundary (JSON Schema or explicit checks); `mypy --strict` checks the shapes after validation |
| C-16 | review-checked | `uuid.uuid7()` (Python 3.14 and later) or a maintained UUID v7 library; timestamps `datetime` with `UTC` |
| C-16a | review-checked | Zero-based indexes and counters |
| C-17 | tool-checked | Explicit exit codes from the entry module, asserted by `pytest` |
| C-45 | tool-checked | Where data names a function: a registry test in `pytest` rejects unknown names |
| C-46 | tool-checked | Where an entry carries two forms: an equality test in `pytest` |
| C-47 | review-checked | Marker fields required by the data file's schema |
| C-48 | tool-checked | Where order is semantic: an independent ordering test in `pytest` |
| C-49 | review-checked | Source citation fields on non-obvious values |
| C-18 | not-applicable | No VIEW in tooling |
| C-19a | tool-checked | The gate commands above run in CI and block merge; `pytest -W error` |
| C-19b | tool-checked | `ruff`, `mypy` and `vulture` read the AST |
| C-19c | review-checked | A custom checker's messages name the rule it enforces |
| C-19d | review-checked | The checks cover every `tooling` path listed in the role-mapping document |
| C-19e | review-checked | CI runner image pinned to a named version |
| C-19f | review-checked | Rules not yet checked are recorded as `TODO(C-n)` or a named lint plan |
| C-20 | tool-checked | `vulture` (unused code) and `deptry` (unused and undeclared dependencies) |
| C-21 | not-applicable | Tooling delivers no artifact |
| C-22 | advisory | Tests through public functions |
| C-23 | tool-checked | `pytest --disable-socket` (`pytest-socket`) blocks network; `ruff` `TID251` keeps time, randomness and the environment in the entry module, so tests inject them |
| C-24 | review-checked | Maintained libraries; one-line justification per dependency in `pyproject.toml` comments |
| C-25 | review-checked | Hub-mandated libraries used where a concern has one |
| C-26 | tool-checked | `pip-licenses` inventory at build; `--fail-on=GPL` rejects copyleft dependencies without an exception |
| C-27 | review-checked | Departures recorded in the exceptions document with owner and expiry |
| C-50 | not-applicable | No standing variant is prescribed for this binding |
| C-28 | advisory | Documentation style |
| C-29 | not-applicable | The delivery profile is the application's, not the tooling's |
| C-30 | tool-checked | Output crossing into an application is validated in `pytest` against the JSON Schema the boundary owns (PT-2, PT-6) |
| C-31 | tool-checked | `ruff` `S105` and `S106`; the repository's secret scanner (C-31) also runs |
| C-32–C-44 | not-applicable | Tooling output is not localized |

Rule sets: MU by kind of code (MU-1a, MU-1b: C-extension packages are `use: unshipped`); compute NN-1–NN-3, NN-5, NN-6, CK-4, CK-7 and CK-8 for training and artifact production; LM-3, LM-4, LM-5 and LM-10–LM-12 where tooling calls a hosted model; PT-2, PT-3 and PT-6 for output crossing into an application.
