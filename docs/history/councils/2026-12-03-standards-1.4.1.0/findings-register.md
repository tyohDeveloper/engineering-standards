# Findings register: engineering-standards 1.4.1.0

Subject: `tyohDeveloper/engineering-standards`, tag `standards-1.4.1.0`, commit `ee8428de0ba951695b41b404bb19e432b526c122`, checked out read-only at `/tmp/council14/hub`.
Reviews merged: Claude Opus 5.5 (O-n), GPT-6.2 Sol (G-n), Gemini 4 Carbon (M-n). Synthesis and re-checks: Claude Opus 5.5. Synthesizer scratch work: `/tmp/council14/work-synth/`.

Severity scale used: blocker, major, minor, note (the brief's scale; the rubric's critical maps to blocker, suggestion to note). Priority uses the hub's levels: required, high, medium, nice to have, low, very low, almost certainly never.

Every suggested change applies going forward. None proposes rewriting dated records (ADRs, release notes, changelogs, closed issues). Suggested rule text is generic; it names no application (ADR-0006).

## Overall verdict

- Policy track: **Ready for bounded pilot**, limited to the scope that adopters already exercise: a TypeScript `application` binding, `single-file` packaging, `state` of `none` or `session`, no store, no identity, no network. The pilot is not a release-readiness verdict. Nobody found or confirmed a blocker.
- Not ready for an owner release decision across the declared scope. Ten confirmed major findings remain. Four of them (F-3, F-4, F-5, F-10) bear directly on routes no adopter has exercised: old-schema records, OS session resume, hosted identity, and SQL pushdown. Keep those routes out of the pilot until the findings are resolved.
- Draft lifecycle track: **Review incomplete**. It is not ready for an owner decision on the next design stage. No worked handoff example exists, and the reading-guide claims were not executed (F-27).
- Rubric proposal (#65): adopt after edits (RB-1 to RB-5).

## Consolidated ratings (R-A to R-L)

Scale: 3 demonstrated, 2 workable, 1 material revision, 0 blocking. No totals are calculated.

| Criterion | Opus | GPT | Gemini | Council | Confidence | Basis |
|---|---|---|---|---|---|---|
| R-A Authority and status | 1 | 2 | 1 | 1 | high | F-1 and F-2 confirmed. Tag authority itself is strong (S-1). |
| R-B Purpose and proportionality | 2 | 1 | 1 | 1 | medium | F-7: the main adopter carries recurring exceptions against fixed limits. F-25 |
| R-C Precision and independent interpretation | 1 | 1 | 1 | 1 | high | F-2, F-4, F-8, F-10, F-13 |
| R-D Internal consistency and scope | 1 | 1 | 1 | 1 | high | F-4, F-10, F-13, F-29 |
| R-E Architecture and behavioral integrity | 2 | 2 | 3 | 2 | medium | Gemini's 3 is not sustained. C-5 is review-only, the C-2 notation is ambiguous (F-24) and the purity mechanism has a gap (F-12). |
| R-F Verification and enforcement honesty | 1 | 1 | 1 | 1 | high | F-3, F-6 and F-12 were reproduced with fixtures. |
| R-G Functional traceability (policy) | NA | not rated separately | 2 | 2 | low | Scoping tests (C-10) and the §3.3 claim test exist. Opus judged the criterion NA for policy. |
| R-G Functional traceability (lifecycle draft) | 1 | 1 | 1 | 1 | medium | F-27 |
| R-H Data, security, operational failure | 1 | 1 | 2 | 1 | medium | F-5 (confirmed by fixture), F-14. The RLS and credential rules are strong (S-8). |
| R-I Exceptions and bounded flexibility | 2 | 1 | 2 | 1 | high | F-13: standing designs are forced into expiring exceptions, which is the exact churn R-I asks about. F-7 |
| R-J Change, adoption, compatibility | 2 | 2 | 2 | 2 | medium | Pinning and forward-only changes work. F-3, F-17 and F-18 are bounded. |
| R-K Agent and maintainer usability | 2 | 1 | 2 | 1 | medium | The F-1 stale entry points are the first files a cold-start agent reads. F-8 |
| R-L Templates, examples, maintenance | 2 | 1 | 1 | 1 | medium | Duplicated lists have drifted (F-1). F-16 |

Ratings disagreements are logged in `council-record.md`.

## Strengths (pros)

| ID | Strength | Evidence |
|---|---|---|
| S-1 | Explicit tag authority with a pin check | The validator fails a record whose `sourceCommit` does not match the tag. The synthesizer's control fixture passes and pin-mismatch fixtures fail. `governance/authority-and-release.md` states that a missing tag fails. |
| S-2 | The standards-to-application dependency is one-way and enforced | ADR-0006. The validator rejects application-specific material in the hub (reviewers' fixtures). No standards text names an application. The MusicKit mentions name an Apple framework, not an application (F-22). |
| S-3 | Per-rule `Check:` lines with stated limits | Examples: C-25 says "hub validator does not check this rule", and the SQL drift check lists exactly what it cannot compare (`standards/bindings/sql.md`). |
| S-4 | Language classes vary obligations instead of dropping them | ADR-0003 rejected one applicability level for all languages. The class table in `coding-core.md` |
| S-5 | Session-lock specification with executable race tests | Profiles §2.2. The `test:session` suite (23 tests, 2 skipped) includes negative controls, and CI runs it on Linux, macOS and Windows. The text defect in F-4 is not in the tested behavior. |
| S-6 | Migration items are kept separate from exceptions | PT-2 in `standards/portability.md` |
| S-7 | Memory-unsafe code rules with validator checks | MU-1 and MU-8. The validator checks `memoryUnsafe` fields when a profile is validated (but see F-3). |
| S-8 | Hosted data rules have behavioral teeth | RLS is mandatory and tested behaviorally (§2.5). User scope comes only from verified credentials (§3.3). Restore covers Blobs. Expand/contract schema changes. |
| S-9 | Accessibility ratchet | AX-7 baseline ratchet |
| S-10 | Precedence between rules is clear | C-21, C-24 and C-26 |
| S-11 | Bindings are standing policy with yearly review, not exceptions | Profiles §3.6 says `.architecture-bindings.json` `reviewOn` entries "do not expire". F-13 asks for the same treatment elsewhere. |
| S-12 | Knowledge-record rules are forward-only and advisory | KR page, "Every rule is advisory" |
| S-13 | Durable-state model states observable guarantees | `standards/durable-state-model.md` has a guarantee table (lines 66-76) and a verification table (line 90). |
| S-14 | The validator has no dependencies | `tools/validate.mjs` runs on plain Node 22. `npm test` 87/87 and `npm run validate` pass at the tag. |

## Merged findings table

| ID | Title | Area | Sources | Status | Severity | Effect | Suggested change | Priority |
|---|---|---|---|---|---|---|---|---|
| F-1 | Authority entry points are stale and contradict each other | R-A, R-K, R-L | O-1, O-3, M-5, G-9 | confirmed | major | Agents and reviewers load a wrong or incomplete rule set | Correct the lists and statements; generate or check the lists | high |
| F-2 | Normative rules depend on history snapshots that are declared non-binding | R-A, R-C | O-2, M-1 | confirmed | major | The meaning of "baseline §n" is undefined | Move the cited baseline sections into `standards/`, or add an explicit carve-out naming one file | high |
| F-3 | Schema-version-1 records skip all profile and memory-unsafe checks | R-F, R-J | O-4, G-2 | confirmed (fixture) | major | Any new record can bypass the profile constraints | Accept version 1 only for pins before the cutoff release | high |
| F-4 | Session resume retry rule contradicts the lock-identity rule | R-D | G-1 | confirmed (single reviewer) | major | An implementer can reintroduce the resume bug that was already fixed | Make the lock-identity clause defer to the resume clause | high |
| F-5 | `hosted-durable` with `identity = none` is permitted, and only `seeded-owner` requires an access gate | R-H | O-6 | confirmed (fixture) | major | A public, unauthenticated, durable store can pass | Forbid the combination or require the access gate; validator check | high |
| F-6 | Validator coverage is described more broadly than it is | R-F | M-3, O-5 | partly confirmed | minor | Reviewers over-trust a passing validator | Correct the `adoption.md` wording; add cheap checks | medium |
| F-7 | Granularity rules cause recurring exceptions; counting is tool-dependent | R-B, R-I | O-7, O-8, G-5, M-7 | confirmed | major | Exception churn in the main adopter; the same code passes or fails depending on the counter | Owner decision on type exports beside a function and on the counting definition | high |
| F-8 | In-repo tooling, tests and scripts have no defined class; TypeScript cannot be declared `tooling` | R-C, R-K | G-6, O-13, M-8 | confirmed (fixture) | major | Adopters diverge; exception E-17 exists only for this | Define the class of tests and scripts; allow `typescript:tooling` | high |
| F-9 | Mobile and per-language scope boundaries are implicit | R-D | O-12, M-2, M-8 | partly confirmed; downgraded | minor | A native-UI mobile app or a Kotlin backend cannot be declared, and the text does not say this is intended | State the boundary; define the stub promotion trigger | medium |
| F-10 | TP-3 permits a domain formula in SQL by exception; the class-boundary trigger forbids it | R-D | G-3 | confirmed (single reviewer) | major | Two reviewers reach opposite decisions on the same query | Pick one rule and state it in both places | medium |
| F-11 | The language-neutral Store port contract names Drizzle | R-D | O-11 | confirmed | minor | Non-TypeScript adopters cannot meet the contract literally | Move Drizzle to the TypeScript binding | medium |
| F-12 | TypeScript C-3 mechanism cannot catch `Math.random`; the C-10 grep conflicts with the C-19 regex limit | R-F | G-4, O-9 | confirmed (fixture) | major | "tool-checked" purity is a false assurance for randomness | Use `no-restricted-properties`; specify the C-10 check | high |
| F-13 | Standing design choices are forced into expiring exceptions | R-I, R-D | O-10, G-8, M-6 | confirmed | major | Renewal churn; conflicts with an AGENTS.md rule; TS-7 changes meaning while claiming not to | Standing-variant mechanism; restore the shim allowance | high |
| F-14 | No privacy or personal-data rules for `authenticated` and hosted profiles | R-H | O-18 | confirmed absence (single reviewer) | minor | Retention, deletion and export of user data are undefined | Owner decision on scope; minimal rule set | medium |
| F-15 | C-19 runner pinning has no check; the hub's own CI floats; action pinning is unaddressed | R-F, R-B | O-14, M-9 | confirmed | minor | The rule is read narrowly; the hub does not follow its own rule | Split C-19; decide whether the hub follows it | medium |
| F-16 | Template gaps | R-L | O-16, O-22, M-13, G-11 | partly confirmed | minor | Adopters invent structure | Add the missing templates and fix the self-referencing field | medium |
| F-17 | A pre-code repository cannot record adoption | R-J | O-20, M-11 | confirmed (fixture) | minor | Adoption must wait for code | Allow a no-binding record with a flag | medium |
| F-18 | Current validator rules are applied to records pinned to older releases | R-J | O-21 (dissent: Gemini) | confirmed; both readings true | minor | Old records can fail without changing | Version-gate the rules or document the behavior | low |
| F-19 | Validation fails from a tarball or shallow clone | R-J | M-4 | partly confirmed; downgraded | minor | Fails only off the documented path | Document the requirement; clearer error | low |
| F-20 | Knowledge-record rules KR-4, KR-5 and KR-16 have unclear edges | R-C | O-19, M-10 | partly confirmed | minor | Inconsistent linking and changelog practice | Clarify the edges | low |
| F-21 | Durable-state model has a stale pinned link and an open scope question | R-L, R-C | M-12, O-26 | confirmed | minor | The reader lands on the 1.0.1.1 profile text | Use a relative link; track the open question | low |
| F-22 | Platform-specific framework detail in neutral text; C-44 has no TypeScript matrix row | R-D | M-14 | not confirmed as a defect; downgraded | note | None material | Optional tidy-up | very low |
| F-23 | The LLM rules do not cover untrusted input that reaches prompts | R-H | M-15 | partly confirmed | minor | Prompt-injection exposure | Add an input-side rule | medium |
| F-24 | C-2 arrow notation is ambiguous | R-C, R-E | O-23 | confirmed | minor | The direction of allowed imports can be misread | Rewrite as "may import" | low |
| F-25 | Hosted §2.5 operational mandates are sized for scale | R-B | O-24 | confirmed (text) | note | Overhead for one-owner deployments | Owner decision on scale tiers | low |
| F-26 | Release classification and changelog hygiene | R-J | O-25 | confirmed (dated records; no rewrite) | note | Version components carry less meaning | Release checklist, going forward only | low |
| F-27 | The lifecycle draft is not ready for the next design stage | R-G (lifecycle) | G-7, M-16 | confirmed as a readiness gap | note | None for policy | Worked handoff example before the next stage | medium |
| F-28 | No browser-support policy | R-D | O-17 | confirmed absence (single reviewer) | minor | Compatibility targets are implicit | Owner decision | low |
| F-29 | "Mandated binding" for clock and identifiers conflicts with "hub defaults, not mandated" | R-D | O-15 | confirmed | minor | Unclear whether a deviation is an exception or a declaration | Make the two tables agree | medium |

Counts: blocker 0, major 10 (F-1, F-2, F-3, F-4, F-5, F-7, F-8, F-10, F-12, F-13), minor 15, note 4.

## Full entries

### F-1 Authority entry points are stale and contradict each other (major, confirmed)
Evidence, re-checked:
- `README.md` line 9 and `AGENTS.md` line 7 list the normative documents. Both omit portability (PT), view and accessibility (VW, AX), memory-unsafe code (MU), compute (CK), LLM services (LM) and knowledge records (KR).
- README lists "bindings" as normative, but 12 of 13 binding files are draft stubs.
- The README Structure table says "imported originals retain authority over these summaries", which contradicts ADR-0004.
- `standards/README.md` line 25 says pages "have not yet been exported", then says they "were exported verbatim on 2026-10-30".
- `docs/history/sources/README.md` keeps a "Not yet imported" section and points to `governance/wiki-reconciliation.md`, a path that no longer exists.
- `standards/README.md` calls KR normative, while the KR page says "Every rule is advisory".

Failure case: an agent that follows AGENTS.md never loads the MU or LM rules for a C or LLM change.
Contrary reading: the hub README links each page, so a careful reader finds them. AGENTS.md, however, is the agent contract.
Suggested change: correct each statement. Keep one list of normative documents, derived from or checked against the validator's `required` list. Give each page one status word. Add a link check for status words, or a list-equality check.
Verify: a validator check fails when a normative page is missing from the AGENTS.md list.

### F-2 Normative rules depend on non-binding history snapshots (major, confirmed)
Evidence:
- `standards/README.md`: "Source snapshots are historical evidence, except for the baseline sections that normative documents cite by number".
- `docs/history/README.md`: "Nothing in this directory is part of the standards or binds an application". It has no carve-out.
- The sources README says the snapshot documents "are not identical".
- Rules cite baseline sections. C-11: "limited to 20 lines under baseline §3.1". C-12: "per baseline §3.3". C-16: "(§18)", unqualified. C-25: "(baseline §18)". C-27: "(baseline §11)". `coding-core.md` line 5: "weakening is an exception under baseline §11". Profiles §2.4: "per §11", unqualified. `versioning.md`: "section 12 of the imported baseline".
- The C-1 role list omits PURE-CORE, although C-12 and the TypeScript binding set a PURE-CORE limit.

Failure case: a reviewer resolving "§11" must choose among non-identical snapshots, or read §11 of the profiles page, which has no §11.
Suggested change, owner decision D-1: either (a) extract the cited sections into one normative file under `standards/` and cite it by rule ID, or (b) name one snapshot file as normative for cited sections only, in both READMEs. Qualify every bare "§n". Add PURE-CORE to C-1.
Verify: no bare section reference remains (a grep for an unqualified `§[0-9]`), and the docs/history README states the carve-out or the citations no longer point there.

### F-3 Schema-version-1 records skip all profile and memory-unsafe checks (major, confirmed)
Evidence: in `tools/validate.mjs` (lines 337-338), the schema version is accepted with `[1,2].includes`, `validateProfile` runs only when `schemaVersion === 2`, and `validateMemoryUnsafe` is called only inside `validateProfile`. Synthesizer fixtures under the 1.4.1.0 validator:
- A version-2 record with `hosted-durable` + `single-file` + `network required` fails with 3 errors.
- The same record with `schemaVersion: 1` passes.
- A version-1 record with no profile and no bindings passes.

ADR-0002: "Existing schema-version-1 records remain valid."
Contrary reading: the ADR intends to keep existing records valid. That covers records issued before version 2, not new ones.
Suggested change: accept version 1 only when `policyVersion` is at or before a cutoff release that the owner names. Otherwise fail with "schema version 2 required from <cutoff>". Decision D-2 sets the cutoff. Third component.
Verify: the v1-bad fixture fails, and a v1 record pinned to the cutoff passes.

### F-4 Session resume retry contradiction (major, confirmed; raised by one reviewer)
Evidence: profiles §2.2.1, line 52: "A lock-identity retry during a resume repeats the resume from its existence check, not from creating the directory." The lock-identity paragraph, line 55: "a starting or resuming session waits briefly (a randomized 10–100 ms) and repeats its start from creating the directory".
Failure case: an implementer following line 55 recreates a directory for a session that another process ended, then reports the resume as successful with no data. That is the behavior the reference tests guard against.
Contrary reading: "repeats its start" could be read as covering starts only. The phrase "a starting or resuming session" defeats that reading.
Suggested change: on line 55, write "a starting session repeats its start from creating the directory; a resuming session repeats per §2.2.1". Third component, no decision needed.
Verify: the text contains one rule for each path, and the existing resume tests still pass.

### F-5 `hosted-durable` with `identity = none` (major, confirmed)
Evidence: profiles §2.5, line 107, requires an access gate only "With `identity = seeded-owner`". §5 lists the cross-dimension checks, and none constrains identity for `hosted-durable`. Synthesizer fixture: `hosted-durable` + `hosted-web` + `sql+json` + `identity none` passes. The §4 "Hosted" shorthand lists only `seeded-owner or authenticated`, but shorthands are not rules. §5 requires scoping tests only "under any `identity` other than `none`".
Failure case: a public durable store with no identity, no gate and no scoping tests is conformant.
Suggested change, decision D-3: (a) forbid `identity = none` with `hosted-durable` (validator constraint), or (b) allow it only behind the §2.5 access gate, extending line 107 to "`identity` of `none` or `seeded-owner`". Option (a) is simpler.
Verify: a fixture with that profile fails.

### F-6 Validator coverage described more broadly than it is (minor, partly confirmed)
Evidence:
- `governance/adoption.md` says the validator checks that "the profile is complete and coherent".
- Profiles §5 lists exactly five cross-dimension constraints and says "Other combinations are checked by the application checks and architecture review below, not by the hub". The gap is therefore disclosed in the normative text. That is why the finding is downgraded from Gemini's major.
- Fixtures that pass: `state none` with a `sql+json+blob` store; `os-app` `device-durable` with store `none`; a `cpp:application` binding with no `memoryUnsafe` entry (MU-1 requires one).
- A `checks[]` requirement of "C-999" passes, because only non-emptiness is checked.
- The validator's `required` list omits `durable-state-model.md`, `artifact-contract.md`, `knowledge-records.md` and ADRs 0002, 0003 and 0007. The link checker still covers them.
- Link anchors are not checked: the code strips `#`. This is a reviewer's claim, not rerun by the synthesizer.

Suggested change: rewrite the adoption.md sentence to match §5. Add cheap checks: `checks[].requirement` matches a known rule-ID pattern; `state none` implies `store none`; a C or C++ binding requires `memoryUnsafe`; extend the `required` list. Third component.

### F-7 Granularity rules cause recurring exceptions; counting is tool-dependent (major, confirmed)
Evidence:
- C-6 allows one export per file. The main adopter (pin 1.3.0.0) carries exception E-16: 12 excluded PURE files, and 11 inline exceptions for a type exported beside its function.
- E-8 (C-11, reducers and hooks) and E-15 (C-12, six files) are further exceptions against the same rules.
- The early adopter (pin 1.0.1.1) ignores type exports and uses PURE-CORE 100 and PURE 150.
- The TypeScript binding mechanism for C-11 is `max-lines-per-function: 20` "(baseline §3.1 counting)". In the synthesizer's ESLint 9.39.5 run, a function with a 20-line body is reported as 22 lines and fails. ESLint counts the signature and the closing brace, so the stated mechanism contradicts the stated counting.

Severity disagreement: Opus and Gemini rated this major, GPT minor. It is resolved as major, because the burden recurs in both adopters and the mechanism mis-measures.
Suggested change, decision D-4: (a) exempt type-only exports from C-6, or count them separately; (b) define counting in tool terms (for example body lines excluding blank lines and comments), and configure `max-lines-per-function` accordingly (`max: 22` with `skipBlankLines`/`skipComments`, or a custom rule); (c) optionally revisit the limits. Second component if limits change, third otherwise.

### F-8 Class of in-repo tooling, tests and scripts undefined (major, confirmed)
Evidence:
- The TypeScript binding declares `Class: application` only. A `typescript:tooling` binding fails: "does not declare class tooling".
- C-19 in the TypeScript binding prescribes custom checkers written against the TypeScript AST, which are tooling.
- The early adopter maps `tools/**` and `scripts/**` to the tooling column in its own document. The main adopter carries E-17, "`tests/**` and `scripts/**` are not linted".
- `coding-core.md` gives no class for test code.

Failure case: two adopters apply different obligations to identical build scripts, and both are defensible.
Suggested change, decision D-5: declare the TypeScript binding for both `application` and `tooling`, with a tooling section. State in `coding-core.md` that test code takes the class of the code it tests (or a stated subset), and that build scripts in an application language take `tooling`. Third component.

### F-9 Mobile and per-language scope boundaries implicit (minor, partly confirmed, downgraded)
Evidence:
- Kotlin and Swift are `platform-shell` only. `kotlin:application` and `swift:application` fail.
- `os-app` covers "Windows, macOS or Linux" only.
- The owner's requirements file (`docs/history/requirements/language-and-environment-scope.md` §1.1) lists Kotlin for "Android delivery" and Swift for "iOS and macOS delivery". It lists application code as TypeScript, Clojure, ClojureScript and Rust.

So the restriction matches the owner's intent. That is why Gemini's major is downgraded. The standards do not state the boundary, and no rule says when a stub binding is promoted beyond "after the first adoption for code".
Suggested change, decision D-6: state in profiles §3.1 that iOS and Android are delivered as `native-shell` around the web application, and that native-UI mobile applications are outside scope until an ADR adds them. Say whether a binding stub may be used before promotion. Third component.

### F-10 TP-3 versus the class-boundary trigger (major, confirmed; raised by one reviewer)
Evidence:
- TP-3 (`standards/components/compute.md` line 83): where data volume requires evaluating a per-row domain formula in the query, "that is a recorded C-27 exception".
- The coding-core rule-set table applies "TP-3, TP-4 for queries" to the `schema` class.
- ADR-0003 and `coding-core.md` line 193: "Domain calculation found outside `application` is a violation remedied by porting, not by exception."
- `sql.md`: "No domain calculation in database functions".

Failure case: one reviewer approves a SQL-side formula with a C-27 entry and a C-46 equality test. Another rejects it as a class-boundary violation. Both cite normative text.
Contrary reading: query text issued from an `application`-class MODEL module is application code. The table's assignment of TP-3 to `schema` undercuts that reading.
Suggested change, decision D-7: (a) state that query expressions issued by MODEL code are `application` class, so TP-3's exception path stands; or (b) forbid SQL-side formulas outright and delete the exception path. Option (a) keeps the C-46 equality test as the control. Third component.

### F-11 Store contract names Drizzle (minor, confirmed)
Evidence: profiles §3.6 port table, line 153, Store contract: "Drizzle, Postgres dialect, PGlite subset". The profiles page is language-neutral, and Drizzle is a TypeScript library.
Suggested change: the contract becomes "Postgres dialect, PGlite subset, schema-sourced row types (C-30)". The Drizzle default moves to the TypeScript binding. Third component.

### F-12 TypeScript purity mechanism gap; C-10 mechanism conflict (major, confirmed)
Evidence: the TypeScript binding C-3 row lists `no-restricted-globals` with `Math.random`. In the synthesizer's ESLint 9.39.5 run, `Math.random()` produced no error while `fetch` did. `no-restricted-globals` matches identifiers, not member expressions. The row is labeled "tool-checked", and C-23 relies on the same rules.
Separately, the C-10 mechanism is a "test-name grep in CI", while C-19 limits regex checks to JSON, Markdown and the built artifact (minor, O-9).
Suggested change: use `no-restricted-properties` for `Math.random` (and `crypto.getRandomValues` if intended), and add a fixture. Specify the C-10 check as a test-runner listing (for example `vitest list`) rather than a source grep, or carve it out of C-19. Third component. No decision needed.

### F-13 Standing design choices forced into expiring exceptions (major, confirmed)
Evidence:
- Profiles §2.4, line 87: the device-durable forward-only migration "replaces the hosted rollback-block rule; the exception is recorded per §11 with owner and expiry". `sql.md` repeats this. So every device-durable adopter must renew an exception for a design the hub itself prescribes.
- AGENTS.md: "Do not convert standing mandated-binding reviews into expiring exceptions."
- C-27's title says "owner and an expiry", while its body says "review date" (O-10).
- The TypeScript binding claims "Extracted from the v2.2 baseline without change of meaning", but TS-7 omits the baseline §1.7/§3.9 allowance for a source-selection shim. The main adopter therefore carries E-18 for exactly that shim (M-6).

Suggested change, decision D-8: add a standing-variant mechanism: a rule variant prescribed by the hub is a declaration with a yearly review, like bindings (S-11), not an exception. Apply it to §2.4. Restore the shim allowance in TS-7. Make C-27's title and body agree. Second component, since several files change.

### F-14 No privacy or personal-data rules (minor, confirmed absence; raised by one reviewer)
Evidence: searching `standards/` and `governance/` for privacy, personal data and retention finds only the compute and LLM pages. `authenticated` and `hosted-durable` profiles store user-owned rows (§3.3) with no rule on retention, deletion, export or logging of personal data.
Severity: Opus treated it as significant. It is held at minor, because no adopter uses these profiles yet. It should be resolved before any `authenticated` pilot.
Suggested change, decision D-9: minimal rules for `authenticated` and multi-user profiles: per-user export and deletion, a retention statement, and no personal data in logs. Third component.

### F-15 C-19 runner pinning (minor, confirmed)
Evidence:
- The TypeScript C-19 row pins `runs-on` to a versioned image and cites Playwright as the usual casualty. It has no check mechanism.
- The hub's `.github/workflows/validate.yml` uses `ubuntu-latest`, `macos-latest` and `windows-latest` for the OS-sensitive lock tests.
- C-19 is a compound rule: tools, custom checkers, runner pin and the regex limit in one row.
- The main adopter's closed E-10 read the pin as a Playwright-compatibility matter only, which shows the narrow reading is natural.
- Pinning actions to commit SHAs is unaddressed (M-9; a preference, not a defect).

Gemini rated this major. It is resolved as minor: there is no correctness failure, the hub is not an application, and C-19 binds applications.
Suggested change, decision D-10: split C-19 into separately checkable items, state the reason for the pin generically (reproducibility), and decide whether the hub's CI follows application rules. Fourth or third component.

### F-16 Template gaps (minor, partly confirmed)
Confirmed:
- `templates/STANDARDS-ADOPTION.json` line 14 asks for `applicationCommit`, the "SHA of the application adoption commit". The record cannot contain the SHA of the commit that adds it.
- `templates/` has no `datastore-ownership.json`, although profiles §3.6 requires one when `store` is not `none`.

Not rechecked (reviewer text): no access-class section in the architecture template (O-22, M-13); ClojureScript appears in the validator's required list but in no template example (G-11). The CLAUDE.md bridge is a note only.
Suggested change: define `applicationCommit` as the commit the adoption was reviewed against, or the parent commit. Add a datastore-ownership template and an access-class section. Fourth or third component.

### F-17 Pre-code adoption impossible (minor, confirmed)
Evidence: a record with no bindings fails with "single-file requires an application-class binding" and "No bindings declared". Profiles §5 says "every packaging ships code".
Suggested change, decision D-11 (small): allow `bindings: []` with an explicit pre-code flag that the validator rejects once code exists, or document that adoption waits for the first code commit.

### F-18 Old-pin records and current rules (minor, confirmed; both readings hold)
Evidence: a record pinned to 1.0.1.1 that declares only `python:tooling` fails a rule added in 1.2.2.0. The real early-adopter record (schema 2, pin 1.0.1.1) and the main adopter's record (pin 1.3.0.0) both pass.
Opus said old records can fail. Gemini said older pins pass without imposing. Both are true for different records.
Suggested change: state in `governance/adoption.md` that the current validator applies its current record-shape rules to every pin, or gate new rules by pin version. Fourth component if documented.

### F-19 Tarball and shallow clone (minor, partly confirmed, downgraded)
Evidence:
- A `git archive` export with a 1.4.1.0 pin fails: "has no commit in releases/approved.json and this is not a git checkout". A 1.0.1.1 pin passes there.
- A `--depth 1` clone fails 11 tag checks.
- The documented CI step is a full `git clone --branch`, which works. The authority document says CI fetches tags.

Gemini rated this major. It is downgraded, because failure occurs only off the documented path.
Suggested change: add one sentence to the adoption CI section, and make the error message name the remedy (fetch tags). Fourth component.

### F-20 KR edge cases (minor, partly confirmed)
Evidence: KR-4 (semantic references), KR-5 (hyperlinks only for navigation and external sources) and KR-16 (decision changelog with an Unreleased section, added in 1.4.1.0). Reviewers note unclear edges: whether a decision entry may link to its issue, and how KR-16's Unreleased section relates to tagged releases. Issue content was not rechecked.
Suggested change: one example for each rule. Fourth component.

### F-21 Durable-state model link and open question (minor, confirmed)
Evidence: line 13 links "current released definition" to commit `9f00458c` (release 1.0.1.1). Line 36 leaves the atomic-operation scope "not settled here".
Suggested change: use a relative link to `profiles.md`, and track the open question in the project context or an issue. Fourth component.

### F-22 Framework detail and C-44 (note, downgraded)
Evidence: MusicKit appears in `swift.md` (Purpose) and profiles §6. It is an Apple framework, not an application, so ADR-0006 is not breached. C-44 is absent from the TypeScript matrix, and profiles §3.7 says C-44 is reserved, so its absence is correct.
Optional: make the Swift Purpose line generic ("platform media and account frameworks").

### F-23 LLM input-side injection (minor, partly confirmed)
Evidence: LM-5, "Output is untrusted input", covers responses. Reviewer M-15 notes that no rule covers untrusted content placed into prompts, or tool actions taken on model output. The full LM page was not re-read beyond LM-5.
Suggested change: add a rule that untrusted content is delimited and never grants tool authority, and that model-triggered actions pass the same authorization as user actions. Third component.

### F-24 C-2 notation (minor, confirmed)
Evidence: C-2 reads "VIEW → CONTROLLER → STATE → PURE". The arrow can be read as either "imports" or "is imported by". The TypeScript row states the direction in words.
Suggested change: rewrite as "may import" sentences. Fourth component.

### F-25 Hosted mandates and scale (note)
Evidence: §2.5 lines 105-106 require a connection pooler, a KV store for ephemeral state, and bot protection for every `hosted-durable` application, including a one-owner deployment behind an access gate.
Suggested change, decision D-12 (low): scale the requirements to `identity` and exposure (public versus gated).

### F-26 Release classification hygiene (note; dated records unchanged)
Evidence: release 1.4.1.0 added KR-16, a new advisory rule, under the third component ("smaller substantive fixes"). Its release note mentions only the Version Meaning page. The tagged CHANGELOG has an "## Unreleased" heading.
These records stay as they are. Going forward: a release checklist item that compares added rule IDs with the release note, and closes "Unreleased" at tagging.

### F-27 Lifecycle draft readiness (note)
Evidence: GPT rated it 1 (major for a draft) and Gemini minor. All three reviewers rated lifecycle R-G at 1. No worked handoff example exists, and the reading-guide claims (for example CLAUDE.md shadowing AGENTS.md) were not executed.
This is a readiness gap, not a policy defect. Before the next design stage: one worked handoff example on a real small change, and an execution of the reading-guide claims.

### F-28 Browser-support policy (minor, confirmed absence)
Evidence: no browser-support target appears in `standards/`. Web APIs cited (WebGPU, OPFS, File System Access) vary by browser.
Suggested change, decision D-13 (low): a generic statement (for example "current and previous major versions of the evergreen engines", or a Baseline target), with fallback rules already partly given.

### F-29 "Mandated binding" versus "hub defaults" (minor, confirmed)
Evidence: in profiles §3.6, the port table rows for clock and identifiers (lines 161 and 175) say "Mandated binding". Line 179 says the libraries named, including UUID v7 identifiers and a UTC clock, "are hub defaults, not ma[ndated]".
Suggested change: make the tables say "hub default binding". Fourth component.

## Findings about the rubric itself

| ID | Finding | Sources | Status | Suggested change | Priority |
|---|---|---|---|---|---|
| RB-1 | Two severity scales are in use (rubric: critical, major, minor, suggestion; brief: blocker, major, minor, note) | R-1, M-17, G-10 | confirmed | One scale, defined once, with the mapping | high |
| RB-2 | Too heavy for a routine review; ratings and severity are conflated in places | R-2, M-17 | partly confirmed | Add a short-form path; state that a rating cites findings but is not derived from a count | medium |
| RB-3 | The rubric pins a stale commit (`f1d5437`) as its example baseline | R-3, M-17 | confirmed by two reviewers, not rechecked | Use a placeholder and require the packet to state the commit | medium |
| RB-4 | There is no intake check of the packet against the repositories | G-10 | confirmed by this council's brief error (the early adopter was described as un-adopted) | Intake step: verify each exemplar's adoption state from its record | high |
| RB-5 | Scenarios do not cover memory-unsafe or native targets, or pre-code adoption | M-18 | confirmed (gap) | Add two scenarios | low |

## Not verified

- Lock behavior on macOS and Windows. Only Linux was run locally; CI covers the others.
- Headed browser tests and the artifact-contract verifier in a browser.
- Application ESLint and CI configurations, beyond the reviewers' lint fixtures (`work-gpt/lint`, `work-opus/eslintfx`) and the synthesizer's run in `work-synth/eslint`.
- Hosted, SQL and RLS routes. No adopter has exercised them (release 1.2.0.0 says so), and no live Postgres test was run.
- GitHub issues #43 to #65 and their discussions.
- Lifecycle reading-guide claims, such as CLAUDE.md shadowing AGENTS.md.
- The anchor-checking claim in F-6 (taken from the reviewer's code reading).
- F-16 (access-class section, ClojureScript example), F-20 issue context and F-23's full LM page: reviewer text not rechecked.
