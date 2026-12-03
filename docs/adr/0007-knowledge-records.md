# ADR-0007: Knowledge Records Follow the Code Rules

## Status and date

Accepted by owner, 2026-12-03; normative from release 1.4.0.0. Proposed 2026-12-03. Owner: David Hoyt / tyohDeveloper. Tracked in #43.

## Context

The coding core applies single sourcing (C-5, C-34), references by name (C-18), and one-way dependency (C-2, ADR-0006) to code. The records around code (requirements, decisions, directions, open questions, issues, topic pages, plans, priorities) have no such rules. In practice they are restated in several places, cross-linked by location, and decided in discussion order, so copies drift, links break on reorganization, and decisions wait on each other in circles.

## Decision

1. Add `standards/knowledge-records.md`, rules KR-1 to KR-15: one source of truth for every record kind; references by semantic name, not hyperlink, path, or section title; decisions as a DAG recorded as tracker dependencies; a requirements hierarchy; a two-layer priority with an `unspecified` level; a priority choice in every decision question about a tracked item; and next-item selection from the graph and priorities.
2. The rules are strongly recommended (SHOULD), not gates (#56). A record that cannot meet one says so where it departs; a standing departure is an exception.
3. Add `templates/DECISION-QUESTION.md`, a generic issue template.
4. Examples are generic (ADR-0006).
5. The rules apply forward only: to records created or substantively changed after adoption. Existing records are not rewritten to conform, in the hub or in adopting repositories (#52).

## Alternatives rejected and why

- **Mandatory rules (MUST).** Rejected: some trackers and tools can only link by URL or cannot record dependencies; a gate would force exceptions everywhere.
- **Section-anchored hyperlinks as references.** Rejected: anchors change when sections are renamed or split, and break silently.
- **Leave records to each application.** Rejected: the same failures recur in every repository, and the code rules already show the remedy.
- **Retroactive conformance.** Rejected: rewriting settled requirements, decisions and records to meet a newer rule risks changing what was agreed, for no gain in the work already done (#52).
- **Priority as a single level.** Rejected: an item that supports a later capability should not jump ahead of core work because of its level alone.

## Consequences

- The hub applies the rules to its own new text only; no cleanup release follows (#52).
- Adopting repositories gain a declared home table (KR-2), stable identifiers, and labels for priority levels.
- A later release provides the internal-hyperlink lint, the dependency cycle check, and the one-level-label check; each examines only new material (#54). None is built in this proposal.
- Each part and open question is a sub-issue of #43, resolved there.

## Evidence and approval

Proposal: #43; decisions in #45 to #56. Accepted by the owner, 2026-12-03, after review of PR #44.

## Supersession

None.
