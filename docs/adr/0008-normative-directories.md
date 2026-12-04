# ADR-0008: Normative Text Lives Only in Normative Directories

## Status and date

Accepted by owner, 2026-12-03; normative from release 1.7.0.0. Owner: David Hoyt / tyohDeveloper. Tracked in #156.

## Context

ADR-0006 made the standards application-neutral, but left two mixed directories. `releases/` held the normative list of approved releases next to notes that name applications, and `docs/adr/` held records naming applications next to ADRs marked normative. Releases 1.5.0.0 and 1.6.0.0 also cited application records as verification, which made the standards depend on applications.

## Decision

1. Normative directories are `standards/`, `governance/`, `templates/`, `tools/` and `tests/`, and they name no application. The root files name none either.
2. `releases/` notes and `docs/adr/` are dated, non-normative records. Their rules are stated in the normative directories, and the records are not edited to fit later rules (forward only).
3. The approved-release list moves to `governance/approved-releases.json`.
4. Changelog sections before 1.3.0.0 move unchanged to `docs/history/`.
5. `standards/baseline-rules.md` identifies its source by manifest hash, not by a path naming an application repository.
6. A release is verified only with hub inputs.
7. The validator fails if a normative directory or root file names a `tyohDeveloper/` repository other than this hub; the release template adds a manual review for bare names.
8. Refining the standards does not advance applications; their uplift is a separate, later process.

## Alternatives rejected and why

- **Move the early release notes or ADRs 0001 to 0004 into `docs/history/`.** Rejected: it moves dated records and splits numbering, where moving one data file and declaring the directories records suffices.
- **Rename the snapshot directories.** Rejected: they sit in `docs/history/`, which may name applications.
- **A list of application names checked by the validator.** Rejected: the list, held in a normative directory, would itself name applications.

## Consequences

- ADR-0006 decision 2's "normative sections of release notes" is superseded: release notes are records.
- Adopting records are unaffected; the validator reads the moved list.

## Evidence and approval

Proposal and decisions P-1 to P-5: #156. Accepted by the owner, 2026-12-03.

## Supersession

Refines ADR-0006 decision 2.
