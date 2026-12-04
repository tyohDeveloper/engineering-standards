# Changelog

## Unreleased

- Proposed for 1.7.0.0 (#156, P-1): `releases/approved.json` moves to `governance/approved-releases.json`; `releases/` holds only non-normative release notes (`releases/README.md`). Links to the list are updated; no note's text changes.

- Proposed for 1.7.0.0 (#156, ADR-0008): `governance/adoption.md` states the one-way dependency (normative directories name no application; applications are uplifted separately), `governance/authority-and-release.md` limits release verification to hub inputs, `docs/adr/` is declared non-normative records, and the release template gains a manual application-name review.

- Added [model council rubric proposal](reviews/model-council-rubric.proposal.md), pending owner review: independent review, evaluation criteria, scenario battery, evidence-bearing findings, rebuttal, and readiness gates. Non-normative; no policy version, enforcement, or application adoption changes.

- `lifecycle/` added (draft, non-normative): business-to-CI lifecycle layer and HTML field guide to Anthropic's tools.


## 1.6.0.0 — 2026-12-03

- Release 1.6.0.0, owner-approved 2026-12-03 (PR #153, decision D-9 in #83): personal-data rules PD-1 to PD-5, cross-references and a validator scope check. See the [release note](releases/1.6.0.0.md).

- (#83): the validator requires a record with `identity = authenticated` or `"personalData": true` to name PD-2 to PD-5 in `checks[]`, and rejects `personalData: false` under `authenticated`.

- (#83): profiles §3.3, LM-10, LM-14 and NN-6 refer to the personal-data rules; the architecture template has a Personal data section.

- (#83, decision D-9): new normative page `standards/personal-data.md`, rules PD-1 to PD-5 (inventory, export, deletion, retention, logs) for `authenticated` applications and any that hold other people's personal data.

## 1.5.0.0 — 2026-12-03

- Release 1.5.0.0, owner-approved 2026-12-03 (PR #147, decisions in #69): baseline rules extracted (BL-1 to BL-7), C-50 standing variants, council decisions D-2 to D-8 and D-10 to D-13, stricter adoption checks, and the 1.4.2.1 copy fixes. See the [release note](releases/1.5.0.0.md).

- (#83 part, decision D-9): profiles §3.3 reserves a personal-data section for `authenticated` and multi-user profiles (per-user export and deletion, retention, no personal data in logs), to be written before the first `authenticated` pilot.

- (#96, decision D-13): profiles §3.1 browser support: the current version of every modern HTML5 browser, obsolete versions unsupported; where a feature cannot work everywhere, the order is Chrome, Safari, Edge, Chromium, Firefox, Opera, with gaps and fallbacks listed in the architecture document.

- (#94, decision D-12): profiles §2.5 tiers the hosted operational mandates by exposure. A `public` deployment needs a connection pooler, a KV store for ephemeral state and bot protection; a `gated` one may use Postgres directly and keep ephemeral state there.

- (#84, decision D-10): C-19 is split into six separately checkable items, C-19a to C-19f; runner pinning (C-19e) gives reproducibility as its reason. The hub follows it: its CI pins `ubuntu-26.04`, `macos-26` and `windows-2025`.

- (#79, decision D-7): query expressions issued by MODEL code are `application` class, so the TP-3 exception path (C-27 with a C-46 equality test) stands; stated in compute TP-3, the coding core language classes and the SQL binding. Database functions, triggers and views stay `schema` class.

- (#78, decision D-6): profiles §3.1 states that iOS and Android ship as `native-shell` around the web application (standalone, offline-capable), with Swift and Kotlin as `platform-shell`; a native-UI mobile application needs an ADR. A draft stub binding may be declared before promotion, with its class minimums.

- (#82, decision D-8): new rule C-50, hub-prescribed variants are standing declarations in the adoption record (`standingVariants`) with an owner and a yearly review, not exceptions; SV-1 is device-durable forward-only migration (profiles §2.4, SQL binding). C-27 says expiry date in title and body. TS-7 restores the BL-2 shim allowances. The validator checks standing-variant entries.

- (#76, decision D-4): type-only exports beside a file's function do not count toward C-6 (BL-2); C-11 counts body lines without blank or comment-only lines (BL-1), and the TypeScript mechanism is `max-lines-per-function` max 22 with blank and comment lines skipped, shown by the `tests/typescript-rules/` fixture. File limits unchanged.

- (#77, decision D-5): tests take the class of the code they test; build scripts, generators and checkers are `tooling`; the role-mapping document lists paths per class. The TypeScript binding declares `application` and `tooling`, with a tooling section.

- (#86, decision D-11): adoption before code. A record may set `"preCode": true` with `"bindings": []`; the validator rejects it once a source file exists in the application repository.

- (#74, decision D-3): `hosted-durable` with `identity = none` is rejected by the validator and profiles §2.5 and §5; a single-owner deployment uses `seeded-owner` behind the access gate.

- (#72, decision D-2): adoption schema version 1 is accepted only for pins at or before 1.0.0.0; later pins need schema version 2, so the profile and memory-unsafe checks always run. ADR-0002 stays as written; the cutoff is the release that introduced version 2.

- (#71 step 5, decision D-1): the validator fails on a baseline-section citation outside the baseline rules page and history, and on a bare `§n` that is not a heading of the same page. Four bare references fixed (artifact contract, profiles, README, version meaning).

- (#71 step 4, decision D-1): README, the standards index, the architecture summary and the exceptions template no longer treat cited baseline sections as binding; the snapshots are history only, and the baseline rules page holds what the standards still use.

- (#71 step 3, decision D-1): the coding core, TypeScript and Rust bindings, profiles and version meaning cite baseline rules by `BL-n`; provenance-only baseline citations are removed, and the coding core status line keeps one derivation sentence. C-21 says a size baseline is never raised by an automated bump.

- (#71 step 2, decision D-1): new normative page `standards/baseline-rules.md`, rules BL-1 to BL-7, extracted from the v2.2 baseline sections the standards depend on and do not restate. Citations move to it in the next step.

- (#71 step 1, council F-2): bare section references to the baseline (C-16 check, profiles migration exception, profiles clock row) name the baseline; C-1 lists PURE-CORE as the core part of PURE with a lower file limit.

- (#85, council F-16): templates define `applicationCommit` as the commit the adoption was reviewed against, add a `datastore-ownership.json` template with the companion-page fields, and give the architecture template a datastores and access-classes section.

- (#89, council F-20): one example each for KR-4, KR-5 and KR-16: tracker references without links, what counts as navigation, and how Unreleased entries move at a tag.

- (#93, council F-24): C-2 states the import direction in "may import" sentences instead of arrows. Meaning unchanged (baseline §1: a layer imports only layers below it).

- (#90, council F-21): the durable-state model links the profile vocabulary relatively (profiles §1) instead of a 1.0.1.1 commit, and its open atomic-operation-scope question is tracked in PROJECT-CONTEXT.

- (#87, council F-18): governance/adoption.md states that a validator applies its own record rules to every pin; the documented clone checks a record with its pinned release's validator.

- (#88, council F-19): governance/adoption.md says to validate from a clone of the tag, and the validator's not-a-checkout error names that remedy.

## 1.4.2.0 — 2026-12-03

- Release 1.4.2.0, owner-approved 2026-12-03 (PR #111, decisions in #69): council fixes, LM-15, stricter adoption checks, Identity from the hosting environment. See the [release note](releases/1.4.2.0.md).

- (owner decision, docs/history/requirements/system-environment-and-io.md §3): profiles §3.6 `Identity` uses the hosting environment's authentication and authorization for `authenticated`; where it supplies none, well-regarded libraries, with Better Auth, CASL or casbin and argon2 as non-normative examples. No home-grown authentication or authorization.

- (#102): TypeScript binding C-3 also bans its restricted globals when reached through `globalThis`, `window` or `self`, with `no-restricted-properties`; the `tests/typescript-rules/` fixture covers it.

- (#75, council F-6): governance/adoption.md states the validator coverage as profiles §5 lists it. New hub checks: `checks[].requirement` names only rule IDs the standards define; `state none` requires `store none`; a C or C++ binding requires a `memoryUnsafe` entry in that language. The required-file list adds the standards index, durable-state model, artifact contract, knowledge records and ADRs 0002, 0003 and 0007.

- (#92, council F-23): new rule LM-15, untrusted content placed in prompts is labeled, delimited data that never grants tool authority, and model-proposed actions pass the same authorization as user requests.

- (#95, council F-26): the release workflow compares added or changed rule IDs with the release note, states the version component and why, and moves included CHANGELOG entries out of Unreleased at tagging. Earlier releases are not reclassified.

- (#80, council F-11): the profiles §3.6 `Store` contract is language-neutral (Postgres dialect, PGlite subset, schema-sourced row types); Drizzle moves to the TypeScript binding Toolchain.

- (#97, council F-29): profiles §3.6 port tables say "Hub default binding" for clock and identifiers, matching the statement below them that these libraries are hub defaults, not mandates.

- (#70, council F-1): `standards/README.md` holds the one index of standards pages, each with one status word (`normative`, `advisory`, `draft`, `navigation`), checked by the validator. README and AGENTS.md point to it instead of keeping their own lists. Knowledge records are `advisory`. Stale "not yet exported" text removed.

- (#81, council F-12): TypeScript binding C-3 bans `Math.random` with `no-restricted-properties`, because `no-restricted-globals` does not match members; fixture in `tests/typescript-rules/`. C-10 checks `scope-*` tests from the runner's listing, not a source search.

- (#73, council F-4): profiles §2.2.1 lock identity gives one retry rule per path. A starting session repeats from creating the directory; a resuming session repeats from its existence check, as Resume already said.

## 1.4.1.0 — 2026-12-03

- Release 1.4.1.0, owner-approved 2026-12-03 (PR #60, decided in #59): KR-16 decision changelogs. A changelog may record decisions before the first tag; one entry per decision, naming its issue and where the current statement lives without restating it; dated, with an optional time and numeric UTC offset. Advisory and forward only. See the [release note](releases/1.4.1.0.md).

## 1.4.0.0 — 2026-12-03

- Release 1.4.0.0, owner-approved 2026-12-03 (PR #44, decisions #45 to #56): ADR-0007 knowledge records. Advisory, forward-only rules KR-1 to KR-15: one source of truth, references by semantic name, decisions as a DAG, two-layer priorities, next-item selection; decision-question template. See the [release note](releases/1.4.0.0.md).

## 1.3.0.0 — 2026-12-03

- Release 1.3.0.0, owner-approved 2026-12-03 (PR #39): ADR-0006 one-way dependency. Normative text names no application; non-normative history moved to `docs/history/`; the adoption registry is retired, and applications check their own record with `validate.mjs --adoption`. See the [release note](releases/1.3.0.0.md).

## 1.2.2.0 — 2026-12-03

- Release 1.2.2.0, owner-approved 2026-12-03 (branch `proposal/1.2.2.0`, PR #40): council patch list S-1 to S-11. Browser cleanup holds each session's lock while deciding; §2.2.1 resume never creates files; Windows unlocked reads allow delete; the validator pins against the tag when no commit is recorded, checks profile coherence and requires a named `os-*` Store engine; SQL drift authority wording; named libraries are defaults; Check clauses for 18 compute rules; AX-7 covers reachable dialogs and panes; template and copy fixes. See the [release note](releases/1.2.2.0.md).

## 1.2.1.0 — 2026-12-03

- Clarifications from OmniUnit's 1.2.0.0 adoption: `.architecture-bindings.json` format and template (profiles §3.6, C-25); AX-7 baseline records a pinned checker version and identifies entries by view, rule and element; AX-8 pairs are named in the README. Versioning table rows for 1.2.0.0 and 1.2.1.0. Release note: `releases/1.2.1.0.md`.

## 1.2.0.0 — 2026-12-03

- Release 1.2.0.0, owner-approved 2026-12-03 (proposed on branch `proposal/language-and-environment-scope`; pilot closed early): language, packaging, size, memory-unsafe code, compute, LLM services, portability, views and accessibility, plus approved-release pinning and binding promotion; see the [release note](releases/1.2.0.0.md).

- Profiles §2.2.1: session-lock model and race tests run on Windows in CI (`LockFileEx`, `FileIdInfo`); two Windows details added to the lockless-directory path from that run: a directory being removed (`ERROR_SHARING_VIOLATION`) is skipped, and cleanup closes its directory handle before removing the directory (issue #30).

## 1.1.2.0 — 2026-12-02

- Session cleanup (profiles §2.2): a free writer lock never ends a browser session; sessions are reclaimed only at their idle limit or by their end action, because a discarded tab drops its lock and returns with its identifier (council question Q-R1). Verification adds a discard case. [1.1.2.0 release note](releases/1.1.2.0.md).

## 1.1.1.0 — 2026-12-02

- Session cleanup (profiles §2.2) deletes only ended sessions; a live session's data is never deleted. Verification adds a fresh-tab or second-instance case (council finding K-02).
- Hosted backup and restore (profiles §2.5) cover `Blobs` (K-20).
- Entry points state hub release authority per ADR-0004; standards index labels corrected; stale `authenticated` remark removed (K-01, K-39).
- Release meaning, verification and adoption effects: [1.1.1.0 release note](releases/1.1.1.0.md).

## 1.1.0.0 — 2026-11-07

- Promoted [durable datastore concurrency classification](standards/durable-state-model.md) to a normative architectural standard with owner approval: serialized accessor, single-writer/opportunistic-readers, single-writer/multiple-readers, and multiple-writers/multiple-readers.
- Defines what an application/system must guarantee and may expect for each durable datastore. Serialized accessor holds entire-datastore exclusion until release, potentially across multiple operations; opportunistic reads provide no atomic or consistent-view guarantee and do not block other access. Lock granularity is an implementation choice.
- Includes synthetic conformance expectations and an explicit manual architecture-review enforcement mapping. Ownership, browser-local binding, and processing exclusion remain supporting architectural clarifications; illustrations are non-normative.
- Release meaning, source authority, approval, verification, and adoption effects: [1.1.0.0 release note](releases/1.1.0.0.md). Existing validator/schema values and application adoption pins are unchanged.

## 1.0.1.1 — 2026-10-30

Copy-only correction. Release note: `releases/1.0.1.1.md`.

- `standards/profiles.md` status line: removed the stale sentence stating that reconciliation with the companion wiki pages was pending; those pages were exported and reconciled at 1.0.0.0 (`governance/wiki-reconciliation.md`, all rows closed).

- OmniUnitConverter-Calculator adoption record pointed at application commit `02db5bd` (PRs #16–#19 merged: devDependencies reclassified, shippable-only license inventory, `classNames.ts` rename, RTL e2e, context remapped to CONTROLLER; E-7 and E-11 closed).

- OmniUnitConverter-Calculator adoption updated to 1.0.1.0 (application PR #11): C-2, C-3, C-20, C-26, C-31 now automated; exceptions E-1..E-6 closed, E-11 opened.

## 1.0.1.0 — 2026-10-30

Pilot refinements from the OmniUnit adoption. Release note: `releases/1.0.1.0.md`.

- C-43: PLATFORM-PURE mapping optional when PURE takes locale and numeral preference as parameters.
- C-19 and TypeScript binding: CI runner images pinned to a versioned image with a review note; `latest` aliases forbidden.
- Templates: exceptions template gains an "Existing carve-outs" section; adoption template gains `applicationCommit` and `applicationPullRequest`.
- Compliance review: unmatched inline carve-outs and unpinned runners are findings.

- Adoption registered: OmniUnitConverter-Calculator at 1.0.0.0, schema 2 (application commit `03a94b4`, PR #2); first schema-2 record and first adoption of a hub-authored release. Pilot findings recorded in the application PR.
- Repository made public 2026-10-30; visibility decision recorded in README; PROJECT-CONTEXT post-release items closed. Documentation only; no normative change.

## 1.0.0.0 — 2026-10-30 (tag pending)

First hub-authored policy release; authority transferred from the `programming` wiki (ADR-0004). Release note: `releases/1.0.0.0.md`.

### Accepted 2026-10-30 (ADR-0002, ADR-0003)

- ADR-0002 delivery profiles: six declared dimensions, state classes, value-bound rules, platform ports; `standards/profiles.md`.
- ADR-0003 language-independent coding core `C-1`–`C-29` with language classes (application, platform-shell, tooling, analysis, schema) with a class boundary trigger; core rules C-30 (one schema source per boundary) and C-31 (no secrets); TypeScript binding (extracted) and stubs for Rust, Swift, Kotlin, Clojure, Python, SQL.
- Adoption schema version 2 (`profile`, `bindings` as language+class pairs); validator checks dimension values, reserved values, binding existence and declared class. Schema version 1 records remain valid.
- Ports have semantic names, per-packaging default implementations and recorded substitution; architecture review gains a profile-match step.
- Application agent template gains profile directives.
- Profile amendments from provisional wiki comparison (hosted-durable operational rules and mandatory RLS, single-file no-network assertions for all states, declaration files, PGlite supersedes SQLite-first), pending verbatim confirmation.
- Localization: core group K (C-32–C-44) from baseline §15; `localization` profile dimension (scope, mode, domains, locales) with validator checks; TypeScript binding entries referencing OmniUnit's integrity, dead-key and prune implementations.
- Verbatim export of the ten programming-wiki pages with provenance; reconciliation decisions applied: standalone storage confirmed, wrapper storage superseded, shell toolkit as adoption choice (`profile.shell`), one-app-one-database with `shared-data` as REMOTE, AGENTS directory wording. Additions: `standards/artifact-contract.md`; core C-16a, C-45–C-49 (data registry, proven-equal, markers, ordering, source citation); C-19 checker rules; C-24 dependency criteria; TypeScript role file limits, TS-6 stack, TS-7 no barrels; review coverage steps; historical W-0001.
- Release note (`releases/1.0.0.0.md`) and wiki reconciliation checklist (`governance/`).

### Adoption

- Registered `tyohDeveloper/apple-music`: policy 2.2, source commit `f30e6e0`, adopted 2026-10-19 ([record](docs/history/adoption-registry.md)).

## 0.1.0.0 — 2026-10-09

### Added

- Shared standards hub structure, governance, review procedures, and application templates.
- Unmodified v2.2 repository snapshots with source commits, file hashes, and licenses.
- Automated hub-integrity validation and GitHub Actions.
- Perplexity Project context and an explicit manual snapshot contract.

### Authority and adoption

- This is a scaffold checkpoint, not a new normative policy release.
- Existing `programming` wiki authority remains unchanged pending owner-reviewed migration.
- No application or data versions changed; no application repositories were modified.

See [release meaning](releases/0.1.0.0.md).
