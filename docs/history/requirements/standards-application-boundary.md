# Requirements: Standards and Application Boundary

**Non-normative.** These are the owner's requirements as stated, kept as history. They are stated as rules in `governance/adoption.md` (one-way dependency) and `governance/authority-and-release.md` (release verification inputs), from release 1.7.0.0 (ADR-0008, #156).

## Owner statement, 2026-12-03

> we are hopefully working on the standards, not any of the applications. it should be a dag (directed acyclic graph) . Hopefully there are no references to the applications in the standards. If there must be, it should be in non-normative files in directories with no normative files. As we refine the standards, we must not advance the applications. Once we've uplifted the standards, we'll go through another process to bring the applications to meet the standards.

Earlier statements of the same rule:

- ADR-0006: "Remove any app references from the standard… Applications refer to the standard, there's no cycle from the standard back to the application."
- "We're not backwards modifing the requirements to meet the new standards." The rule applies forward; dated records are not rewritten.

## Requirements

1. The standards and the applications form a directed acyclic graph with the standards on top.
2. No normative file names an application. A name may appear only in a non-normative file in a directory that holds no normative file.
3. Refining the standards does not advance any application.
4. Bringing applications up to the standards is a separate process that comes after the standards are uplifted.

## Decision log

- 2026-12-03: audit #156 opened. Owner chose option 2 (separate the records), then decisions P-1 to P-5 (a): the approved-release list moves to `governance/`, `releases/` and `docs/adr/` become non-normative records (ADR-0008), the changelog sections before 1.3.0.0 move to `docs/history/`, the baseline rules cite their source by hash, and the validator checks repository names.
- 2026-12-03: release verification no longer uses application records. Releases 1.5.0.0 and 1.6.0.0 had used them; their notes stay as written.
