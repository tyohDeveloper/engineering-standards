# Python Binding (Draft Stub)

Status: Draft stub (ADR-0003), declared by `history-and-prehistory` and `unicode-explorer` (class `tooling`) and awaiting promotion; class `analysis` not yet declared. Not normative. Promoted to normative by an owner-approved release after the first adoption for code ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations.

Class: `tooling`, `analysis`. Applicability follows the `tooling` or `analysis` column in [coding-core.md](../coding-core.md) for the class an application declares; one file covers both classes, with class-specific sections below (ADR-0003 allows one binding per class). The rule matrix is to be completed at promotion.

## Purpose

- `tooling`: build, packaging, release and data-preparation utilities. Not shipped to users.
- `analysis`: exploratory and statistical computation, neural-network training and evaluation, and other work whose output is data, a model or a report. Never shipped; output enters applications only as data under C-14 and C-30, with PT-2 and PT-6 at the boundary.

Library-specific forms of Python (for example NumPy, pandas, Polars, PyTorch, JAX) are libraries within these classes, not separate bindings. Packages with C or C++ extensions are listed as `use: unshipped` libraries under the [memory-unsafe code rules](../components/memory-unsafe-code.md) (MU-1a, MU-1b): pinned with provenance (MU-15) and monitored for vulnerabilities (MU-16), with isolation only where they parse untrusted input. The single-boundary-module rules (MU-3–MU-6) do not apply to unshipped code.

## Expected toolchain and mechanisms (proposed)

- Pinned interpreter and locked dependencies (`uv` or `pip-tools`).
- `ruff` (lint and format), `mypy --strict`, `pytest`.
- Inputs validated (pydantic or explicit checks) and exits with explicit codes and messages (C-15, C-17).
- Scripts are deterministic given inputs; time and randomness are parameters (C-3, C-23).
- Reference data in files, not literals (C-14). UTC and UUIDs (C-16).
- `pip-licenses` or equivalent inventory (C-26).

## Analysis class (proposed)

- Same interpreter pinning, lockfile, `ruff` and `mypy` as tooling; `mypy` may be non-strict for exploratory code, strict for modules reused across analyses.
- Seeded randomness and recorded inputs; results reproducible from a recorded script (C-3, C-23). Notebooks are permitted when they run top to bottom from a clean kernel in the reproducibility run (C-19); code reused across analyses moves to a tested module (C-22).
- Output datasets and models carry provenance: script hash, input hashes, environment lock hash, date (ADR-0003 analysis handoff; CK-7).
- Role rules (C-1–C-10) do not apply; domain calculation that an application needs is ported to an `application` binding (class boundary trigger).

## Compute notes

- Neural training and data preparation run in the `tooling` or `analysis` class; trained models leave as ONNX where supported, with hash and provenance metadata ([compute components](../components/compute.md) NN-2, NN-3, CK-7).
- Training code is not shipped; inference in applications runs through the `Compute` port of an `application` binding.

## Shell scripts

Shell is not a separate binding. It is permitted only as invocation glue: sequential commands, no branching, no data handling, no secrets handling. Anything beyond that is written in Python under this binding (ADR-0003 class boundary trigger).

## Rule matrix

To be completed. Until then, the `tooling` or `analysis` class column sets the minimum obligations for the declared class.
