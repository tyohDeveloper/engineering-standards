# Knowledge Records: Single Source, Semantic References, Decision DAG, Priorities

Status: Advisory from release 1.4.0.0 (ADR-0007, #43): part of the release, and every rule is advisory (see Strength).

The coding core already single-sources code (C-5, C-34), refers to identifiers by name (C-18), and keeps dependencies one-way (C-2, ADR-0006). These rules apply the same ideas to the records around code: requirements, decisions, directions, open questions, issues, topic pages, plans, and priorities.

**Strength.** Each rule is **strongly recommended** (SHOULD). Some cannot be met in every case, for example in a tool that can only link by URL. Where a rule is not met, the record that departs from it says so, briefly, at the point of departure. A standing departure across a repository is an exception under the usual process.

**Forward only.** The rules apply to records created or substantively changed after a repository adopts them. Records that existed before adoption, including requirements, decisions, ADRs, issues, topic pages, changelogs and release notes, are not rewritten to conform, in the hub or in an adopting repository. Changing settled records to meet a newer rule risks altering what was agreed. A pre-existing record that departs from a rule is not a defect and needs no departure note.

**The hub's own text.** From 1.9.0.0 (#239, M-4), the hub's standards, governance pages and templates are exempt from KR-5. Their relative links between rules are navigation for readers of the standards. These rules apply to adopting repositories. Whether the hub follows KR-5 itself is a separate question, and it stays open.

**Checks.** From 1.9.0.0 the hub provides the internal-hyperlink lint for KR-4 and KR-5: `node tools/kr/links.mjs --base <ref> [--repo <owner>/<name>]`. It reports each added Markdown line whose content links inside the repository. Links that start a list item or table row (navigation), external links (citations), images, and code are not findings. An adopting repository runs it in CI and decides whether a finding blocks; the rules stay advisory. Proposed for 1.9.1.0, the hub also provides the dependency cycle check for KR-8 and KR-9 (`node tools/kr/cycles.mjs --input <tracker.json> [--since <date>]`) and the one-level-label check for KR-12 (`node tools/kr/labels.mjs --input <tracker.json> [--since <date>] [--decision-label <name>] [--level-prefix <prefix>]`). Both read a tracker-neutral JSON file (`tools/kr/tracker.schema.json`). `node tools/kr/export-github.mjs --repo <owner>/<name> --out <tracker.json>` writes that file for a GitHub repository, and only that helper needs tracker credentials. Each checker exits 1 on findings; as with the lint, the adopting repository decides whether a finding blocks. The rest stay review-checked (#54). Following the forward-only rule, a checker examines only new material: changed lines in a pull request, or records after the repository's recorded adoption commit.

Goal: no duplicated knowledge, and no circular reasoning about what to handle next.

## A. One source of truth

**KR-1 Each item of knowledge has exactly one authoritative record.** A requirement, decision, direction, open question, priority, or dependency is stated in one place. Other places do not restate it; at most they refer to it by name (KR-4). A restatement found elsewhere is a defect, like a duplicated value (C-34). Two kinds of record are not copies, provided neither claims to be the current statement: a dated record (an ADR, a changelog entry, a release note, a closed issue) and a navigation summary (a README's documentation list, an index page).
Check: review-checked.

**KR-2 Each repository declares where each kind of record lives.** One table maps kinds of record to their single home: for example, agreed requirements in the requirements document; concepts, decisions, and directions on their topic page; an open question, with its discussion and resolution, in its issue, which the topic page names; data structure in the schemas; status and contribution rules in the README. The table is the one place that says where things go.
Check: review-checked; the table exists and every record kind in use appears in it.

**KR-3 A record moves; it is not copied.** When an item changes kind (an open question becomes a decision, or a decision becomes a requirement), it moves to its new home and is removed from the old one. The old home may keep a reference by name.
Check: review-checked.

## B. Semantic references

**KR-4 Cross-record references use semantic names, not locations.** A reference names the item by its stable identifier, such as `R-13`, `ADR-0007`, or `C-5`. Tracker items use the tracker's own reference form: on GitHub, `#43` within a repository and `owner/repo#43` across repositories (issues and pull requests share one number space). Where a tracker has no such form, use `issue-43` and `pr-43`, with the repository name first across repositories (`engineering-standards issue-43`). A whole page may be named by its title. References do not use hyperlinks, file paths, section or subsection titles, or section numbers (`§3.6`), which change when documents are reorganized.
Example: a record writes "decided in #59" or "see R-13", not a Markdown link to the issue's URL or to a heading. On GitHub, `#59` renders as a link by itself; that rendering is the tracker's, not a hyperlink in the content.
Check: tool-checkable lint that reports internal hyperlinks outside navigation; review for section-title and section-number references.

**KR-5 Hyperlinks are for navigation and external sources only.** Navigation lists (a README's documentation list, an index page, a wiki home page, page footers) and citations of external sources may use hyperlinks. Content does not.
Example: a README's list of documents links each page, and a requirement citing a published standard links it. A decision entry in a changelog is content: it names its issue as `#59`, with no link.
Check: same lint as KR-4.

**KR-6 Identifiers are stable.** An identifier is never reused or renumbered. A retired item keeps its identifier and says what replaced it.
Check: review-checked.

**KR-7 Cross-area references are rare.** Where references between areas multiply, the records are probably split in the wrong place; prefer moving the item (KR-3) over adding references.
Check: review-checked.

## C. Decisions form a DAG

**KR-8 Decision dependencies form a directed acyclic graph where possible.** A decision depends only on decisions that can be made before it. Dependencies are recorded once, as the issue tracker's "blocked by" relationships, not in prose (KR-1). Sub-issues record hierarchy (a part of a larger item), not dependency (an order); neither stands in for the other.
Check: tool-checkable cycle detection over tracker dependencies.

**KR-9 Cycles are noticed and broken.** A cycle is not forbidden, but it is reported and broken where it can be: by splitting a decision, by deciding one side provisionally, or by recording that the items must be decided together as one decision.
Check: the cycle check in KR-8; review for how each remaining cycle is handled.

**KR-10 Requirements form a hierarchy.** A requirement may refine a parent requirement, naming it (KR-4). The hierarchy is a tree or DAG, never a cycle.
Check: review-checked; tool-checkable where parents are machine-readable.

## D. Priorities

**KR-11 Priority has two layers.** The first layer is the capability or area an item supports, in an order the repository declares once (KR-2), for example a core capability before its extensions. The second layer is a level within that layer:

| Level | Meaning |
|---|---|
| required | Cannot be omitted. |
| high | Wanted soon. |
| medium | Wanted. |
| nice to have | Welcome if cheap. |
| low | Unlikely soon. |
| very low | Unlikely. |
| almost certainly never | Kept so it is not lost or re-raised. |
| unspecified | Not yet set. |

A repository may rename levels to fit its tracker, but keeps their order.
Check: review-checked.

**KR-12 Each item's priority is recorded once.** As an issue label, or beside an agreed requirement. Not in prose elsewhere.
Check: tool-checkable: each open decision issue has exactly one level label.

**KR-13 Unspecified is a valid level.** Setting a priority is itself a decision, so an unspecified item may be brought up for decision ahead of its eventual level.
Check: review-checked.

**KR-14 Decision questions offer a priority choice.** Whenever a decision question about a tracked item (a requirement, decision, issue, or open question) is put to the owner, in an issue or by an agent during a session, the choices include changing the item's priority (to any level, including deferring) as well as the answer options. Choosing a new priority is a complete response; the answer can wait. Operational questions, such as approving a merge, choosing an account, or providing a credential, are not decision questions and carry no priority choice.
Check: review-checked; the decision-question template carries both sections.

## E. What to handle next

**KR-15 The next item comes from the graph and priorities, not from discussion order.** Ready items are those with no unresolved blockers (KR-8). Among ready items, order by the first priority layer, then the level (KR-11); unspecified items are offered first, together, for a priority decision (KR-13), not as the next work item. This removes circular reasoning about what to handle next.
Check: review-checked; tool-checkable where the tracker exposes dependencies and labels.

## F. Decision changelogs

**KR-16 A changelog may record decisions, one entry each, from the start.** From release 1.4.1.0 (#59). A repository may keep a changelog of decisions before its first tagged release, and should where decisions are made before a release. It is the same changelog file, with an Unreleased section; the first release adds its version heading. A decision entry names the decision and its issue (KR-4) and names where the current statement lives (KR-2), without restating it (KR-1). Each decision has its own entry, even when one issue settles several. An entry carries a date. Where order within a day matters it also carries a time with a numeric UTC offset, for example `2026-12-03 15:24 -06:00`, not a zone name. The date and time are when the decision was recorded in its home (the commit that recorded it), not when its issue closed. Entries that describe a release's changes are not decision entries; they describe what changed.
Example: before the first tag the changelog has only `## Unreleased`, holding entries such as `- 2026-12-03 15:24 -06:00: session idle limit is 24 hours (#12); current statement: R-7.` At each tag, the entries the release includes move under its version heading, and entries for work outside it stay under Unreleased.
Check: review-checked.
