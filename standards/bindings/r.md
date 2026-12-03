# R Binding (Draft Stub)

Status: Draft stub. Not normative. Promoted to normative by an owner-approved release after the first adoption for code ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations.

Class: `analysis`. Applicability follows the `analysis` column in [coding-core.md](../coding-core.md); output enters applications as data under C-14 and C-30.

## Purpose

Exploratory and statistical analysis whose output is data or a report. Never shipped.

## Expected toolchain and mechanisms (proposed)

- R version pinned; `renv` lockfile for packages.
- `lintr`, `styler`; `testthat` for functions reused across analyses.
- Seeded randomness and recorded inputs; results reproducible from a recorded script (C-3, C-23).
- Output datasets carry provenance: script hash, input hashes, date (ADR-0003 analysis handoff).

## Rule matrix

To be completed. Until then, the `analysis` class column sets the minimum obligations.
