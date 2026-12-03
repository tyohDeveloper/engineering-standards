# Council review: engineering-standards 1.4.1.0 (reviewer "opus")

Reviewer: Claude Opus, as provided by the platform, low effort, single pass, 2026-12-03. Independent first pass under the draft model council rubric. Read-only. Disposable work in `/tmp/council14/work-opus/` (a hub copy `hub/`, validator fixtures `fx/`, ESLint fixtures `eslintfx/`). No other reviewer's file was read.

Baseline: tag `standards-1.4.1.0`, commit `ee8428de0ba951695b41b404bb19e432b526c122`, confirmed with `git rev-parse` in the copy. The tag tree holds non-normative material (`lifecycle/`, `reviews/model-council-rubric.proposal.md`, `docs/history/`). I treated it as draft or history, as each file's status line says.

Executed: `npm run validate` (passes: 43 required files, 14 hashes, 86 Markdown files), `npm test` (87 of 87 pass), `npm run test:session` (23 tests, OK, 2 skipped), about 25 validator fixtures with compliant controls, and 3 ESLint fixtures. Everything else is tabletop reasoning and is labelled that way.

---

## 1. Summary

The standards are well above average for a solo-owner, agent-run portfolio. The authority model is explicit and mostly carried through: the tag is authoritative, `main` is only a proposal, and the application's copy defers to the release. ADRs record rejected alternatives. Rule IDs are stable and each rule has a Check clause. Most rules say honestly what the hub validator does not check. Several rule sets are unusually rigorous for this scale:

- the session-lock specification, which comes with an executable race model;
- the memory-unsafe code inventory;
- the portability cutover, which separates migration items from exceptions;
- the user-scope rule built on verified credentials.

The main weaknesses are structural rather than conceptual:

- The text that says what is normative is stale at the two entry points agents read first.
- The most-enforced rules (granularity, exceptions) still depend on section numbers in two application-sourced historical snapshots.
- The adoption-record validator has a silent bypass (`schemaVersion: 1`).
- The hosted profile has a gap in access control and privacy.
- Several "language-neutral" rules are TypeScript or Drizzle rules in disguise, which blocks the declared Rust, Kotlin and Clojure scope.
- The fixed granularity limits generate recurring exception churn in the most advanced exemplar.

Under the rubric's gates, the policy track is ready for a bounded pilot or continued use within the TypeScript `single-file` scope that has actually been exercised. It is not at the rubric's "ready for owner release decision" bar for the hosted and non-TypeScript profiles. The lifecycle draft track is "review incomplete".

### Top five changes

1. **Repair the authority entry points (O-1, O-2, O-3).** List every normative rule set in README and AGENTS.md (PT, VW/AX, MU, CK, LM, KR are missing). Copy the baseline v2.2 sections the core cites (§3.1 to §3.8, §4, §6 to §11, §13, §18) into one hub-owned normative page with stable rule IDs, and give the profile rules IDs. That ends dependence on application-sourced snapshots and unqualified "§18" references.
2. **Close the validator's silent paths (O-4, O-5, O-21).** Retire or explicitly gate `schemaVersion: 1`. Check that each `checks[].requirement` cites known rule IDs. Optionally report applicable mandatory rules that have no mapping. Make the record checks version-aware, or say plainly that the latest record shape applies.
3. **Close the hosted access-control and privacy gaps (O-6, O-18).** Forbid `hosted-durable` with `identity = none` unless the record declares a public-write store with stated abuse controls. Add a short privacy rule set for `authenticated` profiles: personal data in logs, retention, user export and deletion, and deletion against backups.
4. **Make the language-neutral layers neutral (O-11, O-12).** Move Drizzle out of the `Store` port contract and into the TypeScript binding. State the SQL drift-check outcome without naming a tool. Decide on purpose whether Kotlin may be `application` class and Clojure `tooling` class.
5. **Rebalance granularity and exceptions (O-7, O-8, O-10).** Add a small set of standing structural allowances (exhaustive dispatch over a closed union, declarative data literals, a type exported beside its function), each checkable by lint. Correct the TypeScript C-11 mechanism (ESLint `max: 22`, or redefine the rule in ESLint terms). Turn policy-sanctioned departures, such as `device-durable` forward-only migrations, into rules instead of perpetual expiring exceptions.

---

## 2. Ratings (R-A to R-L)

Ordinal ratings with no total. Confidence is given per rating.

| ID | Rating | Confidence | Justification |
|---|---|---|---|
| R-A Authority and status | **1** | high | The conflict challenge resolves correctly when the rules are applied (see section 5, scenario "Exception and stale pin"). However, the declared lists of normative documents in README line 9 and AGENTS.md line 7 omit half of the normative rule sets (O-1). Normative content is incorporated by § number from non-normative history (O-2). Several orientation pages contradict themselves (O-3). The fixes are small. |
| R-B Purpose and proportionality | **2** (borderline 1) | medium | Mostly proportionate: size budgets are guidance not gates (C-21, C-24), named libraries are defaults not mandates (profiles §3.6), and the KR rules are advisory and forward-only. The challenged granularity limit creates recurring churn (O-7). The hosted operational mandates do not scale with exposure (O-24). The `Drizzle` mandate in a neutral contract fails the non-TypeScript cases (O-11, rated under R-D). |
| R-C Precision | **1** | medium-high | Borderline cases are resolved differently by the exemplars or by the text itself: test and script class (O-13), the runner-pin intent in C-19 (O-14), type-only exports under C-6 (O-7), "mandated binding" (O-15), C-27 "expiry" against "review date" (O-10), the C-2 chain (O-23), and unqualified § references (O-2). |
| R-D Consistency and scope | **1** | high | The applicability matrix (section 5) holds for TypeScript `single-file`. It breaks for a Rust or Kotlin `backend-service` with a SQL store: the `Store` contract names Drizzle and the drift check exists only for Drizzle Kit (O-11). Kotlin cannot be declared `application` (O-12, fixture). The C-19 ban on regex conflicts with the TypeScript C-10 grep (O-9). |
| R-E Architecture and behavioral integrity | **2** | medium | A traced user action goes through CONTROLLER, STATE, PURE and VIEW with injected time, errors as values, and validation at the port. The roles protect behavior (C-3, C-5, C-10, VW-1). C-5, the single-sourcing rule, is review-only. The C-2 arrow chain does not by itself say whether VIEW may import PURE (O-23). |
| R-F Verification honesty | **1** | high | Strengths: the validator states its limits, and the MU and pin checks work (fixtures). Defects: a `schemaVersion: 1` record skips every profile, binding and MU check (O-4, fixture). `checks[]` accepts any text (O-5, fixture). The TypeScript C-11 mechanism fails a compliant control (O-8, fixture). |
| R-G Business traceability | policy: **NA**; lifecycle draft: **1** | low-medium | The policy track does not claim business traceability; C-22 test naming and KR-10 are the only hooks. The lifecycle README lists 13 stages with no artifacts, handoffs or trace links. I did not evaluate the 48 KB reading guide in depth. |
| R-H Data, security, operational failure | **1** | medium | Strong in places: §3.3 user scope from verified credentials, with a required mismatched-claim test; behavioral RLS tests; restore that covers blobs; device backup routes per OS; the session-lock specification. Gaps: `hosted-durable` with `identity = none` is allowed with no access rule (O-6, fixture), and there are no privacy rules for authenticated hosted data (O-18). |
| R-I Exceptions and bounded flexibility | **2** | medium-high | All three paths are distinguished. An ordinary exception is a C-27 entry with an owner and a date. An unrecorded override is caught by the compliance review ("an unmatched carve-out is a finding"). A standing binding uses yearly `reviewOn` and does not expire. The PT-2 migration items are a model of bounded flexibility. Weaknesses: policy-sanctioned designs are forced into expiring exceptions (O-10), and fixed limits produce long exception lists (O-7). |
| R-J Change, adoption, compatibility | **2** | medium | The pin model is clear, a stale pin is not a violation, release notes state adoption effects by application type, and binding promotion is defined. Weaknesses: the validator imposes the latest record shape on old pins (O-21, fixture), there is no adoption path for repositories without code or for KR rules only (O-20), and 9 releases landed in two days (O-25, note). |
| R-K Agent usability | **2** | medium | Tabletop cold start (section 5) succeeds through the application's retrieval table. The hub's own entry points mislead (O-1). About 9 documents plus a history snapshot are needed to read one granularity rule (O-2). The approval boundaries are clear. |
| R-L Templates and maintenance | **2** | high | The adoption template validates once placeholders are replaced, and the placeholder check catches leftovers (fixture). Defects: a self-referential `applicationCommit` field (O-22), missing templates for two of the three required declaration files, and no durable access-class section in the architecture template (O-16). Prose paths the link checker cannot see have drifted (O-3). |

---

## 3. Strengths (pros)

- **S-1 The authority chain is explicit and works in practice.** README: "The tagged hub release is the authoritative statement … `main` between releases is proposed text". The application template says "If this copy and the tagged release disagree, the release wins". Both exemplar adoption documents carry that sentence. ADR-0004 and ADR-0006 record the rejected alternatives.
- **S-2 The dependency runs one way (ADR-0006).** Normative text names no application, and findings are filed where the problem is (`governance/adoption.md`, "Findings"). The registry was retired with a stated drift reason ("it listed one application at 1.0.1.0 while the application pinned 1.2.1.0"). This is the right structural choice, and it is enforced: the validator fails if an `adoption/` directory exists.
- **S-3 The release pin is checked.** `approved.json` plus the tag-commit check, with a documented fallback while the tag's own hash is not yet recorded. Fixtures: `control.json` (correct 1.4.1.0 tag commit) passes; `wrong-commit.json` fails with "sourceCommit does not match tag standards-1.4.1.0".
- **S-4 Verification modes are stated per rule, and limits are stated honestly.** Every C-n has a Check line. C-25 and C-27 say "The hub validator does not check this rule". PT-15 says "the hub validator checks only the record's own fields". README says validation "does not claim to validate application architecture".
- **S-5 Obligations vary by language class.** The coding-core table keeps tooling and analysis code out of application rules while "Domain calculation found outside `application` is a violation remedied by porting, not by exception". This answers the language-class escape scenario without over-applying rules.
- **S-6 The session lock is specified to the level of the failure modes and tested.** Profiles §2.2 and §2.2.1 cover lock identity, deletion order and the discarded-tab case. `tests/session-lock` ran 23 tests, OK, 2 skipped, and CI runs on Linux, macOS and Windows. Few standards at any scale back a concurrency rule with a reference model.
- **S-7 The portability cutover is a good model of bounded flexibility.** PT-2: "A migration item is not a C-27 exception: it needs no owner approval or expiry date … Missing a trigger … is a departure and needs a C-27 exception." This avoids churn without hiding debt.
- **S-8 The memory-unsafe rules suit the owner's C and C++ concern.** MU-2 says "Incorporate, do not author", citing CISA and NSA guidance, and isolation choices need a reason. Fixtures: `mu-bad.json` (first-party C with no exception and `c99`) fails with MU-2 and MU-8 messages; `mu-control.json` passes; in-process isolation without `isolationReason` fails with an MU-7 message.
- **S-9 Security rules are behavioral rather than structural.** §3.3: "A user identifier supplied by the caller … is never trusted as scope", with a required mismatched-claim test. §2.5 RLS tests assert behavior and catalog flags. Restore "covers every authoritative store, including `Blobs`".
- **S-10 The AX-7 baseline works as a ratchet.** It pins the checker version, gives each entry an owner and expiry, and "fails on any violation not in the baseline, and … a fixed violation [is] removed". The exemplar evidence is in section 6.
- **S-11 The KR rules are proportionate.** They are advisory and forward-only ("Changing settled records to meet a newer rule risks altering what was agreed"), which fits the owner's instruction not to rewrite dated records.

---

## 4. Findings (cons)

Severity uses the brief's scale (blocker, major, minor, note). The rubric's critical, major, minor and suggestion map onto it; see R-1. Status is "confirmed" where a fixture or exact text shows the failure, and "suspected" where it rests on tabletop reasoning. Each record is a compacted version of the rubric's finding standard (see R-2).

### O-1 The declared normative set is stale at both authority entry points
- **Track and criteria:** policy; R-A, R-K. **Kind:** contradiction. **Severity:** major. **Status:** confirmed. **Confidence:** high; exact text.
- **Evidence:** AGENTS.md line 7 says "The normative documents are the coding core, bindings, profiles, durable datastore classification, artifact contract, and the baseline sections they cite." README line 9 has the same list. Yet `portability.md`, `views-and-accessibility.md`, `components/{memory-unsafe-code,compute,llm-services}.md` (all "Normative from release 1.2.0.0") and `knowledge-records.md` ("Normative from release 1.4.0.0") are missing.
- **Failure case:** An agent that follows the hub AGENTS contract treats PT, VW/AX, MU, CK, LM and KR as non-normative and skips them.
- **Effect:** Coding agents, which the owner relies on, are misdirected at the first document they are told to read.
- **Strongest contrary reading:** Each page's status line says it is normative, and the class table in the core links them. That does not resolve the problem, because the entry point claims to be the complete list.
- **Correction:** Replace the list with "every page under `standards/` whose status line says Normative", or list them all. Add a validator check that each status-line-normative page appears in README.
- **Verification:** grep the README list against the status lines.
- **Necessity:** necessary.

### O-2 Normative content depends on § numbers in two application-sourced historical snapshots
- **Track and criteria:** policy; R-A, R-C, R-L. **Kind:** ambiguity and drift. **Severity:** major. **Status:** confirmed. **Confidence:** high.
- **Evidence:**
  - README line 9: "…and the sections of the pinned v2.2 baseline they cite by number".
  - C-11: "limited to 20 lines under baseline §3.1, with its counting convention"; C-12: "Role-specific file limits per baseline §3.3".
  - The baseline exists only as `docs/history/sources/source-snapshots/{history-and-prehistory,Unicode-Explorer}/CODING-STANDARDS.md`. The sources README calls these "Non-normative history" and says "The documents are not identical". By my diff, §1 to §18 differ only in §12.
  - The baseline examples are application-specific (§3.8 cites `useRpnXEditField` and "the DMS parser").
  - Unqualified references: C-16 "(§18)" and profiles §3.6 "PLATFORM-PURE binding (§18)" sit in documents with no §18. Profiles §2.4 and `sql.md` say "per §11" and "per the baseline".
- **Failure case:** To apply C-11, a reader must open a file under `docs/history/` that is named for an application and decide which of two copies is "the baseline". A future edit to either snapshot is forbidden ("immutable"), so the normative text can never be corrected in place.
- **Effect:** ADR-0006's one-way dependency holds in name only for the granularity rules. KR-4 ("References do not use … section numbers (`§3.6`)") cannot be met by the hub's own future edits. Readers must resolve "§18" by guesswork.
- **Contrary reading:** The snapshots are hash-pinned, so the content is stable. That gives stability, not clarity, application neutrality or editability.
- **Correction:** Add one hub-owned normative page, for example "Baseline rules incorporated from v2.2", holding the cited sections verbatim with stable IDs (B-3.1 and so on, or folded into C-n allowances). Point C-6, C-11, C-12, C-19, C-22, C-24, C-26 and C-27 at it, and qualify every remaining § as "profiles §x" or "baseline §x".
- **Verification:** `rg "baseline §|\(§[0-9]"` in `standards/` returns only qualified references to hub pages.
- **Migration:** none for applications (the meaning is unchanged); one release.
- **Necessity:** necessary for authority clarity. The exact page layout is taste.

### O-3 Orientation and history pages contradict themselves, and prose paths have drifted
- **Criteria:** R-A, R-L. **Kind:** drift. **Severity:** minor. **Status:** confirmed. **Confidence:** high.
- **Evidence:**
  - `docs/history/sources/README.md` has a heading "Not yet imported" ("The core and companion `programming` wiki pages have not been exported") followed by a section describing their export on 2026-10-30. It points to "`governance/wiki-reconciliation.md`", which moved to `docs/history/` in 1.3.0.0.
  - `standards/README.md` line 25: "…have not yet been exported from the companion wiki pages. The companion pages were exported verbatim on 2026-10-30…"
  - `PROJECT-CONTEXT.md` "Open decisions" stops at 1.2.1.0 and records a Project Files snapshot at 1.1.2.0.
  - `releases/1.4.1.0.md`: "one smaller substantive addition (Version Meaning page)". The addition is KR-16.
  - `durable-state-model.md` links the profile vocabulary at a 1.0.1.1 commit as the "current released definition".
- **Effect:** Each item is small, but together they teach agents that the hub's own text is unreliable. The link checker cannot see paths written in backticks.
- **Correction:** A copy-only fourth-component release. Optionally extend the validator to resolve backticked repository paths outside `docs/history/sources/source-snapshots/`.
- **Necessity:** necessary (correctness); the lint is optional.

### O-4 `schemaVersion: 1` adoption records skip all profile, binding and memory-unsafe checks
- **Criteria:** R-F, R-J. **Kind:** enforcement gap. **Severity:** major. **Status:** confirmed by fixture. **Confidence:** high.
- **Evidence:** `tools/validate.mjs` lines 337 and 338: `expect([1, 2].includes(record.schemaVersion)…); if (record.schemaVersion === 2) validateProfile(record, file);`. Profiles §5: "Applications declare all seven dimensions and the ports used in `STANDARDS-ADOPTION.json` schema version 2." C-29: "Check: validator for declaration". No normative text defines schema version 1 or allows it at 1.4.1.0.
- **Fixtures:**

  | Fixture | Content | Result |
  |---|---|---|
  | `v2-bad-profile.json` (control) | `single-file` plus `hosted-durable` plus `network: required` | fails with three coherence errors |
  | `v1-bad-profile.json` | the same profile with `schemaVersion: 1` | exit 0 |
  | `v1-no-profile.json` | `schemaVersion: 1` with no profile and no bindings | exit 0 |

- **Effect:** Changing one field turns off the C-29 declaration check, the application-class binding check and every MU field check, and CI stays green.
- **Contrary reading:** Version 1 is kept for records that predate profiles. But records that predate 1.3.0.0 must already run a validator of 1.3.0.0 or later, and the check ignores `policyVersion`.
- **Correction:** Accept `schemaVersion: 1` only when `policyVersion` is an approved release earlier than the one that introduced version 2. Otherwise fail. Add the test.
- **Verification:** `v1-no-profile.json` at 1.4.1.0 fails; a version 1 record pinned to 1.0.0.0 still passes.

### O-5 `checks[]` has no identifier or coverage check, so an enforcement matrix cannot be audited mechanically
- **Criteria:** R-F, R-L. **Kind:** enforcement gap. **Severity:** major. **Status:** confirmed. **Confidence:** medium on severity, high on fact.
- **Evidence:** The validator only requires `nonEmpty(check?.requirement)` and a command when automated. Fixtures: `bogus-requirement.json` (`"anything at all"`, command `true`), `unknown-rule.json` (`"C-999"`) and `all-manual.json` (one manual entry, `"everything"`) all exit 0. `governance/adoption.md` says "Map each requirement to a real local check command or a named manual review".
- **Exemplar:** The OmniUnit record has 39 entries and none for C-1, C-4, C-5, C-7 to C-10, C-13, C-16, C-17, C-28 to C-30, C-36 or C-37. Its Markdown matrix covers some of these; the machine-readable record does not.
- **Effect:** A reviewer cannot tell "not applicable" from "forgotten". The record looks complete because it is long.
- **Contrary reading:** The validator "cannot prove that the application runs the checks it claims", which is honestly stated. Coverage is a separate and cheap property, though, and it can be checked.
- **Correction:**
  1. Require each `requirement` to begin with one or more known rule IDs (`C-n`, `PT-n`, `AX-n`, and so on).
  2. Optionally print, as a warning only, the mandatory rules for the declared classes that have no entry and no `notApplicable` entry.
- **Verification:** `unknown-rule.json` fails; OmniUnit's record produces a warning list.
- **Necessity:** step 1 is necessary; step 2 is a preference.

### O-6 `hosted-durable` with `identity = none` is allowed, and no access-control rule then applies
- **Criteria:** R-H, R-D. **Kind:** safety gap. **Severity:** major. Potentially critical; owner scoping is needed. **Status:** confirmed for the text and validator; the consequence is tabletop. **Confidence:** medium.
- **Evidence:**
  - Profiles §2.5: "With `identity = seeded-owner`, an access gate … stands in front of the application."
  - "Row-level security on every user-owned table" applies, but with no identity there are no user-owned rows.
  - The §4 "Hosted" shorthand lists "seeded-owner or authenticated", but shorthands are "shorthands only".
  - Fixture `hosted-no-ports.json` (`hosted-durable`, `hosted-web`, `sql+json`, `identity: none`, `network: required`, `ports: []`) exits 0.
- **Failure case:** An agent declares a hosted writable store with no identity, for example a "quick" shared tool. No rule requires a gate, RLS or authorization. Rate limiting and bot protection are the only controls, so anyone on the internet can read, overwrite or delete all of the data.
- **Contrary reading:** Anonymous public services are legitimate (paste bins, public counters). True, but then the standard should say which guarantees replace identity.
- **Correction:** Either (a) forbid `identity = none` with `hosted-durable` in text and validator, or (b) require an explicit `publicWrite` declaration with stated abuse, retention and moderation controls and a review item. I recommend (a) now and (b) when a real case appears.
- **Verification:** the fixture fails, and a `seeded-owner` control passes.

### O-7 Fixed granularity limits create recurring exception churn and have no standing structural allowances
- **Criteria:** R-B, R-I, R-C. **Kind:** unjustified burden and ambiguity. **Severity:** major. **Status:** confirmed by exemplar; the generality is suspected. **Confidence:** medium.
- **Evidence:**
  - C-11 sets 20 lines; C-12 points to baseline §3.3 (PURE 100 or 150, STATE and CONTROLLER 150, VIEW 250).
  - C-6 is "One export per file (baseline §3.2), subject to its explicit allowances". Baseline §3.2 is scoped to PURE, but C-6 reads as if it covers every file.
  - Baseline §3.4 has a carve-out for VIEW markup only.
  - Exemplar: OmniUnit EXCEPTIONS E-8 (four reducer switch bodies and 11 hooks), E-9, E-15 (six files, one of them 824 lines), E-16 (12 multi-export PURE files plus 11 inline `EXCEPTION [§3.2]` comments for "a type exported beside its function"). That is about 35 files under granularity exceptions, all with review date 2027-04-30.
- **Failure case (scenario "Competing rules"):** A reducer that switches over a closed discriminated union with 25 cases. Splitting it scatters one decision table across files. The only path is an expiring exception, renewed indefinitely.
- **Effect:** Exceptions stop signalling real debt. Agents learn that exceptions are routine.
- **Contrary reading:** The limits are deliberate "hard limits, not guidelines", because small units suit agent edits and review. I accept that as the goal; it is the owner's choice, and the line count is a proxy for it.
- **Correction (smallest):**
  1. State whether type-only exports count under C-6. I recommend that they do not.
  2. Add two or three named allowances, each with a lint-checkable shape: an exhaustive `switch` or `match` over a closed union, with one line per arm or an arm that delegates to a function; a declarative data literal (or move it to DATA under C-14); a type co-located with its function.
  3. Keep everything else under C-27.
- **Alternative:** Replace line counts with a cognitive-complexity limit (for example `complexity: 10`, already in the TypeScript binding for C-13) plus a looser line cap. This changes meaning, so it would be a second-component release.
- **Necessity:** clarifying type exports is necessary. The size of the limits is taste, and the owner decides.

### O-8 The TypeScript C-11 mechanism does not implement C-11 and fails a compliant control
- **Criteria:** R-F. **Kind:** enforcement mismatch. **Severity:** minor (it over-enforces). **Status:** confirmed by fixture. **Confidence:** high.
- **Evidence:** `bindings/typescript.md` line 32: "`max-lines-per-function: 20` on exported functions (baseline §3.1 counting)". Baseline §3.1: "body is ≤ 20 lines, excluding the signature line and the closing brace". ESLint 9 with `max-lines-per-function: {max: 20}`:

  | File | Expected under C-11 | ESLint result |
  |---|---|---|
  | `compliant-exported-20-body.js` | passes (20-line body) | fails, "too many lines (22)" |
  | `violating-exported-21-body.js` | fails | fails (23) |
  | `local-helper-30-body.js` (not exported) | not covered by C-11 | fails (32) |

  The rule has no setting for "exported only" or for excluding the signature.
- **Effect:** Compliant code fails. That feeds O-7's exception lists, and the binding's claim of "baseline counting" is not true.
- **Correction:** Either set `max: 22`, accept that ESLint applies the limit to all functions, and say so, or redefine C-11 in the binding's terms. A custom AST rule is the third option.
- **Verification:** rerun the three fixtures.

### O-9 The TypeScript binding contradicts C-19, and one verification mode is mislabelled
- **Criteria:** R-D, R-F. **Kind:** contradiction. **Severity:** minor. **Status:** confirmed. **Confidence:** high.
- **Evidence:**
  - C-19: "Checkers operate on the language AST; regex is permitted only for JSON, Markdown and the built artifact."
  - TypeScript C-10: "Tests named `scope-*` must exist … checked by a test-name grep in CI". A grep over source files is a regex check.
  - TypeScript C-22 is labelled "review-checked" but its mechanism is "enforced by Vitest config".
  - The presence of a test name is also a weak proxy for C-10, which is a security invariant.
- **Correction:** Use a Vitest reporter or `--list` output (structured JSON) for C-10, and relabel C-22 as tool-checked.

### O-10 Policy-sanctioned designs are forced into expiring exceptions, and "expiry" and "review date" are used interchangeably
- **Criteria:** R-I, R-C. **Kind:** contradiction. **Severity:** minor. **Status:** confirmed. **Confidence:** high.
- **Evidence:**
  - Profiles §2.4 (`device-durable`): migrations "are forward-only … This replaces the hosted rollback-block rule; the exception is recorded per §11 with owner and expiry." `sql.md` line 14 repeats this.
  - AGENTS.md: "Do not convert standing mandated-binding reviews into expiring exceptions."
  - C-27's title is "owner and an expiry", but its body says "review date".
  - The EXCEPTIONS template says "actual exceptions expire". Baseline §3.7 says "Expires:". OmniUnit uses "Review by".
- **Failure case:** Every `device-durable` application holds a permanent exception that must be renewed for a rule the standard itself prescribes.
- **Correction:**
  1. In profiles §2.4, make forward-only migrations with backup-before-migrate the rule for `device-durable`, with no exception.
  2. Define C-27 as: an entry has a review date; at that date it is renewed, closed or escalated. "Expired" means the review date has passed.
- **Necessity:** necessary.

### O-11 The language-neutral `Store` contract and the SQL drift check are Drizzle-specific
- **Criteria:** R-D, R-B. **Kind:** contradiction and scope. **Severity:** major. **Status:** confirmed from text; tabletop consequence. **Confidence:** high.
- **Evidence:**
  - Profiles §3.6, `Store` row: "Contract: Drizzle, Postgres dialect, PGlite subset".
  - `sql.md` drift check: the procedures exist only for "Drizzle Kit 0.x" and "Drizzle Kit 1.x".
  - `sql.md` line 13 says the "Migration tool [is] named by the application (Drizzle Kit is the current default for TypeScript applications)", but no outcome is defined for other tools.
  - Portability PT-2: "For TypeScript applications the Drizzle table definitions are the authoring source".
  - Release 1.2.0.0: "The SQL drift check … and the row-level-security test route have therefore not been tried on an application."
- **Failure case (applicability matrix, section 5):** A Rust `backend-service` (declared scope: Rust, PostgreSQL) cannot meet a contract that names a TypeScript ORM, and it has no defined way to meet the normative drift outcome.
- **Correction:**
  1. Change the `Store` contract to "Postgres dialect, PGlite subset; schema source per the SQL binding".
  2. State the drift outcome neutrally, in the form `sql.md` already uses ("regenerate → no new migration; replay on empty DB → equals declared schema").
  3. Keep the Drizzle procedure as the TypeScript reference implementation.
- **Verification:** `rg -i drizzle standards/profiles.md standards/portability.md` returns only examples.

### O-12 The declared language scope and binding classes do not match
- **Criteria:** R-D, R-J. **Kind:** omission or ambiguity. **Severity:** minor (the restriction may be intended). **Status:** confirmed by fixture. **Confidence:** high on fact, low on intent.
- **Evidence:**
  - Only `typescript.md` is normative. Rust, Kotlin, Clojure, ClojureScript, Python and SQL are draft stubs.
  - `kotlin.md`: "Class: `platform-shell`". Fixture `kotlin-app.json` (`os-app` with Kotlin as `application`) fails: "Binding \"kotlin\" does not declare class \"application\"".
  - `clojure-tooling.json` fails the same way. `python-tooling.json` passes.
  - The owner's declared scope includes Kotlin, and Android as a target.
- **Effect:** A Kotlin `backend-service`, a Compose desktop app, or Clojure build tooling cannot be declared. Stub promotion only happens on first adoption, so the first such project hits a validator wall before it can start the promotion path.
- **Correction:** Record the decision either way. If allowed, add the classes to the stubs. The stub minimum, the core class column, already defines the obligations (a strength of the promotion design).

### O-13 The class of test code and build scripts is undefined
- **Criteria:** R-C, R-D. **Kind:** ambiguity. **Severity:** minor. **Status:** confirmed by exemplars. **Confidence:** medium.
- **Evidence:**
  - C-19: "Enforcement scope covers the whole application … never only the already-compliant layer".
  - The coding core defines classes for bindings, not for directories.
  - OmniUnit E-17: "`tests/**` and `scripts/**` are not linted by ESLint", recorded as an exception to C-11, C-12, C-2 and C-3.
  - Unicode-Explorer maps "`tools/**`, `scripts/**`" to the `tooling` column.
- **Effect:** Two adopters read the same rule two ways: one as a whole-application obligation needing an exception, the other as a class assignment. Neither reading is wrong under the text.
- **Correction:** One sentence: tests follow the class of the code they test, for C-3 and C-23 only; build scripts in an application binding are `tooling` class when mapped so in the role mapping.

### O-14 C-19 is a compound rule under one ID, and its runner-pin clause is enforced nowhere
- **Criteria:** R-C, R-F. **Kind:** ambiguity and enforcement gap. **Severity:** minor. **Status:** confirmed. **Confidence:** high.
- **Evidence:**
  - C-19 bundles at least six obligations: gating, AST-only checkers, failure messages naming rules, whole-application scope, runner pins with a review note, and `TODO(C-n)` plans.
  - The TypeScript binding gives a reason that invites a narrow reading: "Playwright browser installs are the usual casualty of a floating image".
  - OmniUnit closed E-10 by moving "all CI jobs … on `ubuntu-latest`", while its record maps "C-19 build gating" to `npm run build`.
  - Unicode-Explorer pins `ubuntu-24.04 # pinned per engineering-standards C-19`.
  - The hub's own `validate.yml` uses `ubuntu-latest`, `macos-latest` and `windows-latest`, although its validator is tooling-class code for which C-19 is mandatory.
- **Effect:** One check entry claims a whole compound rule, so partial compliance is invisible. Two adopters read the intent differently, and the hub does not follow the rule itself.
- **Correction:** Split C-19 into sub-IDs (C-19a to C-19f) so each can be mapped. Either pin the hub's runners or state that the hub is exempt.

### O-15 "Mandated binding" has no consistent referent
- **Criteria:** R-C. **Kind:** ambiguity. **Severity:** minor. **Status:** confirmed. **Confidence:** high.
- **Evidence:**
  - C-25: "Where the hub mandates a library for a concern (time, identifiers, numerics), applications use it."
  - C-16: "tool-checked by the mandated binding (§18)". C-43: "goes through the mandated binding".
  - Profiles §3.6: "The libraries this section names … are hub defaults, not mandates … Where the hub names no default (the date-time library, C-43's formatting binding), the entry names the application's own choice."
  - TS-6 is a "Mandated `single-file` stack".
- **Effect:** By its own trigger, C-25 is close to vacuous, yet every application keeps a manifest with `org-mandated` or `team-editable` entries. Readers cannot tell a hub mandate from an application's recorded choice.
- **Correction:** Rename the concept to "recorded binding" (a manifest entry). Reserve "mandated" for a hub-wide requirement and list those explicitly, which may be none apart from TS-6.

### O-16 Declaration files and templates are missing for required records
- **Criteria:** R-L. **Kind:** omission. **Severity:** minor. **Status:** confirmed. **Confidence:** high.
- **Evidence:**
  - Profiles §3.6: "Applications also commit three declaration files … `.architecture-bindings.json` …, `datastore-ownership.json` …, and the PLATFORM-PURE allowlist". Only `templates/architecture-bindings.json` exists, and no format is defined for the other two.
  - `durable-state-model.md`: "Record each datastore's access class … in the application's architecture documentation". `templates/ARCHITECTURE.application.md` has no section for it, and `rg -i "access class" templates` returns nothing.
  - For the small offline tool scenario, it is unclear whether a `store = none` application with no ports owes the PLATFORM-PURE allowlist.
- **Correction:** Add the two templates or fold them into the adoption record. Add a "Datastores" section to the architecture template. State that the allowlist is required only where PLATFORM-PURE is mapped.

### O-17 The owner's browser-support policy is not in the standards
- **Criteria:** R-D, R-B. **Kind:** omission. **Severity:** minor. **Status:** confirmed. **Confidence:** high.
- **Evidence:**
  - `rg -i "firefox|opera|supported browser" standards governance templates` finds nothing normative.
  - The session verification names `chrome://discards`.
  - The `Compute` default is "WebGPU, WebGL 2 fallback", where support differs by browser.
  - AX-8 asks each application to choose pairs ("'Any modern browser' is not a list").
  - The owner context gives "current versions of all modern browsers … the order is Chrome, Safari, Edge, Chromium, Firefox, Opera".
- **Effect:** Each application re-decides support and test priority, and agents have nothing to cite when a feature works in Chrome only.
- **Correction:** A short profiles rule for HTML5 packaging values stating the supported set and the fallback priority order, plus which browsers e2e tests must cover at minimum. Owner decision.

### O-18 Hosted profiles have no privacy or personal-data rules
- **Criteria:** R-H. **Kind:** safety gap. **Severity:** major for `authenticated`; not applicable to `seeded-owner`. **Status:** confirmed omission. **Confidence:** medium.
- **Evidence:**
  - `rg -i "privacy|personal data|retention" standards` finds only NN-6 and LM-10/LM-14.
  - §2.5 requires "structured logs with request identifiers", but nothing addresses personal data in logs.
  - There is nothing on user data export or deletion, retention, or how deletion interacts with the mandated backups.
- **Failure case:** An authenticated multi-user application (declared in scope; §3.3 covers multi-user `backend-service`) logs email addresses and request bodies. A user asks to delete their account, and the backups keep the data indefinitely. No rule applies.
- **Correction:** Four lines in §2.5 or a PV rule set:
  1. Personal data is classified in the architecture document, as LM-10 already does for LLM providers.
  2. Logs carry identifiers, not personal values.
  3. An `authenticated` application ships account export and deletion.
  4. Backup retention is declared, so deletion is complete after N days.

### O-19 KR-4's ban on section references is impractical for the hub and for decision locators
- **Criteria:** R-C, R-K. **Kind:** ambiguity. **Severity:** minor. **Status:** confirmed. **Confidence:** medium.
- **Evidence:**
  - KR-4: "References do not use hyperlinks, file paths, section or subsection titles, or section numbers (`§3.6`)."
  - `profiles.md` has no rule IDs (its headings are numbered sections only), so any future hub edit that refers to a profile rule must break KR-4.
  - KR-16 requires naming "where the current statement lives".
  - Exemplar multiCalc's decision changelog (before adoption, so not a defect) writes "Recorded on the Keys and keypad wiki page, Shift decisions section" and "15:55 CST". That is a section title and a zone name, the two forms the hub chose to exclude, which shows the natural practice runs the other way.
- **Effect:** On a long page, a page-level locator is imprecise. Authors either break KR-4 or lose precision.
- **Correction:** Allow stable anchor identifiers (for example a decision ID `D-12`, or a heading anchor declared stable) as semantic names. Give profile rules IDs (`PR-n`), which also serves O-2.

### O-20 No adoption path exists for repositories without code or for the KR rules alone
- **Criteria:** R-J, R-K. **Kind:** omission. **Severity:** major for the owner's workflow; medium consequence. **Status:** confirmed by code and exemplar. **Confidence:** medium.
- **Evidence:**
  - The validator requires `profile.packaging` and "an application-class binding, because every packaging ships code", and fails with "No bindings declared".
  - The KR rules "apply to records created or substantively changed after a repository adopts them".
  - multiCalc's README: "They are not finished, so multiCalc has **not adopted them yet** … No version is pinned". Its contribution rules restate the KR rules locally.
- **Effect:** A project in its requirements phase, the stage where KR matters most, cannot pin the release whose rules it already follows. Its local copy then drifts, which is the exact failure KR-1 targets.
- **Correction:** Add a record mode `scope: "records-only"` (no profile or bindings; KR, templates and C-28 only), validated separately. It is promoted to a full record when code starts.

### O-21 The validator applies the latest record rules to old pins
- **Criteria:** R-J. **Kind:** compatibility. **Severity:** minor. **Status:** confirmed by fixture. **Confidence:** high.
- **Evidence:**
  - `governance/adoption.md`: "An application pinning a release before 1.3.0.0 runs the validator from `standards-1.3.0.0` or later."
  - Fixture `old-pin-new-rule.json`: pinned to 1.0.1.1, `single-file`, bindings `python:tooling` only. Under the 1.4.1.0 validator it fails with "single-file requires an application-class binding", a rule added in 1.2.2.0 that the 1.0.1.1 validator did not have.
- **Effect:** The rubric's adequate outcome is "latest policy is not silently imposed". For the record's shape, it is imposed.
- **Correction:** Either key the profile checks to `policyVersion`, or state in the adoption guide that the record must meet the shape rules of the validator release that checks it. The second is the smaller change.

### O-22 The template field `applicationCommit` cannot be filled in its own commit
- **Criteria:** R-L. **Kind:** template defect. **Severity:** note. **Status:** confirmed. **Confidence:** high.
- **Evidence:** `templates/STANDARDS-ADOPTION.json` line 14: `"applicationCommit": "<40-character SHA of the application adoption commit>"`. A commit cannot contain its own hash. The hub solved the same problem for `approved.json` ("added in the first commit after tagging"). OmniUnit's record omits the field.
- **Correction:** Remove the field, or document it as "added in the follow-up commit", following the `approved.json` pattern.

### O-23 C-2 compresses the baseline layer rule into a chain and loses "may import any layer below"
- **Criteria:** R-C, R-E. **Kind:** ambiguity. **Severity:** minor. **Status:** confirmed. **Confidence:** medium.
- **Evidence:**
  - C-2: "VIEW → CONTROLLER → STATE → PURE".
  - Baseline §1: "A layer may import from layers **below** it."
  - The TypeScript C-2 mechanism lists PURE and DATA restrictions and ports only.
- **Failure case (borderline classification):** A VIEW imports a PURE formatter. Read as a strict chain, this violates C-2. Read with the baseline, it is allowed. C-5 applies only to recomputing domain values.
- **Correction:** Add the sentence "Each role may import any role below it in this order".

### O-24 Hosted operational mandates do not scale with exposure
- **Criteria:** R-B. **Kind:** unjustified burden. **Severity:** minor. **Status:** suspected; tabletop. **Confidence:** medium.
- **Evidence:** §2.5 applies to every `hosted-durable` application: "a connection pooler (PgBouncer or provider equivalent)", "ephemeral state (sessions, rate counters) in a KV store, not in Postgres tables", and "Bot protection on public endpoints".
- **Failure case:** A `seeded-owner` application behind an identity-aware proxy has no public endpoints. It still owes a pooler and a separate KV store.
- **Correction:** Condition the pooler and KV store on `identity = authenticated` or a public endpoint. Keep them as defaults otherwise.
- **Necessity:** taste-leaning. Simpler alternative: Postgres `UNLOGGED` tables for ephemeral state.

### O-25 Release meaning and cadence
- **Criteria:** R-J. **Kind:** ambiguity. **Severity:** note. **Status:** confirmed. **Confidence:** medium.
- **Evidence:**
  - `versioning.md`: "Third: smaller substantive fixes". Release 1.4.1.0 added a new rule (KR-16) as a third-component change.
  - Nine approved releases dated 2026-12-02 to 2026-12-03 (`approved.json`).
  - OmniUnit pins 1.3.0.0, two releases behind on the day it adopted.
- **Effect:** The meaning of the third component drifts. Frequent releases are fine while pins are deliberate (the model handles this), but each one costs an adoption review.
- **Correction:** Define the third component as "smaller substantive fixes or additions with no adoption-record change". Consider batching advisory additions.

### O-26 The durable datastore classification has no rule IDs, no machine declaration, and open questions in normative text
- **Criteria:** R-C, R-F. **Kind:** ambiguity. **Severity:** minor. **Status:** confirmed. **Confidence:** medium.
- **Evidence:**
  - The page states obligations in prose ("must identify … declare the access class"), with no IDs.
  - "Browser-local's hierarchy placement remains open".
  - Enforcement is entirely manual, and there is no field in the adoption record.
  - The style differs from every other normative page.
- **Effect:** The obligations cannot be cited under KR-4 or mapped in `checks[]` (see O-5).
- **Correction:** Give the obligations IDs (DS-1 to DS-6, following the existing enforcement table). Move the open question to an issue (KR-1).

### Findings about the rubric (the draft method is part of the repository; hub #65)

#### R-1 Severity scales differ between the rubric and this brief
- **Criteria:** method. **Severity:** minor. **Confidence:** high.
- **Evidence:** The rubric uses "critical / major / minor / suggestion". The brief uses "blocker, major, minor, note".
- **Effect:** The synthesizer must map the scales, and "blocker" might be read as the rating 0 (blocking defect) rather than the rubric's severity "critical".
- **Correction:** Pick one scale and state its mapping to the 0 to 3 ratings.

#### R-2 The method is heavy for one pass
- **Criteria:** method. **Severity:** minor. **Confidence:** medium.
- **Evidence:**
  - The finding record has 19 fields, over 12 criteria and 9 scenarios in 3 tracks.
  - Rating 2 requires that "remaining defects are minor and bounded", so any major finding forces a 1, and the rating duplicates the severity.
- **What I did:** I used a compacted record (evidence, failure, effect, contrary reading, correction, verification, necessity), a short form for minor findings and notes, and kept "borderline" notes where the forced rating misleads.
- **Correction:** Allow a short form for minor findings and suggestions, and let a rating of 2 coexist with an isolated major finding that has a small correction.

#### R-3 The rubric's orientation is stale
- **Criteria:** method. **Severity:** note.
- **Evidence:**
  - It is pinned to `f1d5437`, which predates 1.1.0.0, and it links procedures at that commit.
  - Its contract table is not filled in for this run.
  - Its "Unreleased" changelog entry has sat through four releases.
- **Correction:** At adoption, make the contract a fill-in block per run and drop the inspection pin.

---

## 5. Scenario battery

| Scenario | Profile and governing clauses | Steps and result | Status | Findings |
|---|---|---|---|---|
| Small offline tool | `single-file`, `state = none`; profiles §3.1, artifact contract, TS-5, TS-6, C-21 | The applicable rules are explicit, and hosted mechanisms do not leak in (RLS, Jobs and Store are excluded by the §3.1 "No embedded database engine" rule and the §3.6 "forbidden for `single-file`"). Leaks: §3.6 asks for three declaration files "applications also commit" with no profile condition on the allowlist, and §3.8 "Integrity constraints … enforced in the database" "apply to all applications now". Fixture `control.json` validates. | tabletop-supported, plus validator executed | O-16 |
| Durable hosted app | `hosted-durable`, `authenticated`; §2.5, §3.3, C-10, C-15 | User-scoped write: C-10 invariant in STATE or PURE, plus RLS, plus a verified-credential scope. Failed validation: C-15 at the port, and PT-2 for contracts. Unauthorized request: RLS behavioral test and the §3.3 mismatched-claim test. Migration: rollback blocks, applied before traffic. Backup and restore: includes blobs. Database checks and application invariants are kept apart ("Storage-layer security is additional, never the sole mechanism"). Gaps: `identity = none` passes; no privacy rules; how often the restore is tested is unstated. | tabletop plus fixture `hosted-no-ports.json` | O-6, O-18, O-24 |
| Native shell boundary | `native-shell`; §3.1, C-30, class table | File and secret access through `Files` and `Secrets` ports over "one typed message port (C-30)", with the schema owned on one side. Putting domain computation in a Swift `platform-shell`: prohibited by "Domain calculation found outside `application` is a violation remedied by porting" and "The web application is unchanged inside the shell". Clear. | tabletop-supported | (strength S-5) |
| Language-class escape | Python `tooling` computing shipped tables | The core text catches runtime domain logic labelled as tooling. Borderline: build-time precomputation of shipped DATA by tooling. C-14 and C-30 treat the output as data with a schema, but "domain calculation" is not defined for generators, so two reviewers could differ. Fixtures: `python-tooling.json` passes; `clojure-tooling.json` fails because of the binding's class list. | tabletop plus fixtures | O-12, O-13 |
| Green CI with a violation | hub validator (the only hub checker); TypeScript C-11 mechanism | (a) `schemaVersion: 1` record: violating fixture green, control red, so the checker misses it without saying so. (b) Unknown rule ID in `checks[]`: green. (c) ESLint C-11 fixture: compliant control red (over-enforces). (d) MU fixtures: violating red, control green, as claimed. Application-level ESLint C-2 and C-3 checks were not run (see section 8). | executed | O-4, O-5, O-8 |
| Exception and stale pin | C-27, AX-7, `governance/adoption.md` | Inline suppression: C-27 requires a matching entry, and the compliance review treats an unmatched carve-out as a finding; the matching command is optional ("otherwise manual review"). Overdue exception: no hub mechanism; only an application command or review. Stale pin: the OmniUnit (1.3.0.0) and Unicode-Explorer (1.0.1.1) records both pass under the 1.4.1.0 validator, so a stale pin is not a violation. But the latest record rules apply to old pins (O-21 fixture). | executed plus tabletop | O-10, O-21 |
| Competing rules | C-24 and C-26 against C-21; C-11 against clarity | Large maintained library: C-24 is "a preference rather than a gate"; C-21's 5% gzip regression gates; C-26 licensing gates. The path is clear and the precedence is stated (C-26 decides licensing). Large pure function: only an expiring exception is available; there is no allowance or owner-decision path for "decomposition worsens clarity". | tabletop | O-7 |
| Business change | lifecycle draft | The lifecycle README names stages but has no artifact, link or handoff format. Policy-side hooks: KR-10 requirement hierarchy and C-22 test names carrying rule or feature IDs. These are not enough to trace a new acceptance condition. Correctly labelled as draft. | tabletop; reading guide not evaluated | R-G |
| Interrupted change | `session` (§2.2, §2.2.1), `device-durable` (§2.4), `Jobs` contract | Interrupted session: specified in detail and tested (23 tests). Failed `device-durable` migration: "failure restores the backup and reports". Cancelled job: `Jobs` is "Resumable from checkpoint; one run per scope; progress and cancellation", but the contract is not detailed (who records checkpoints, and how they are tested). Lost connectivity: `optional-refresh` "all stored data is readable offline". Hosted mid-migration failure: covered by transactional migrations (schema class C-17). | executed (session) plus tabletop | none new; the `Jobs` contract is thin (note) |

**Applicability matrix used for R-D.** Profile A is TypeScript, `single-file`, `state = none`. Profile B is Rust `backend-service`, `hosted-durable`, SQL `schema` class.

| Rule area | A | B | Conflict |
|---|---|---|---|
| C-1 to C-23 | `application` column; TypeScript binding normative | `application` column; Rust binding is a stub, so the class minimum applies | none |
| §3.1, artifact contract | applies | not applicable | none |
| §2.5 operations, RLS | not applicable | applies | none |
| §3.6 `Store` contract | forbidden | "Drizzle, Postgres dialect" | yes: a TypeScript ORM is named for a Rust service (O-11) |
| SQL drift check | not applicable | normative outcome, procedure only for Drizzle Kit | yes: no defined route (O-11) |
| PT-2, PT-3 | only at cross-binding boundaries (none) | the SQL↔Rust boundary needs fixtures | none |
| KR | advisory | advisory | none |

---

## 6. Exemplar evidence used

Each item is evidence for a standards finding, not a review of the application.

- **OmniUnit, granularity exceptions E-8, E-9, E-15 and E-16** (about 35 files, reducers, co-located types): supports O-7 and O-8, showing the burden of the fixed limits and that the ESLint mechanism over-counts.
- **OmniUnit E-17** (tests and scripts not linted) **against Unicode-Explorer's `tooling` mapping for `tools/**` and `scripts/**`**: supports O-13, two readings of the same text.
- **OmniUnit closed E-10** (moved to `ubuntu-latest`) **against Unicode-Explorer's pinned `ubuntu-24.04`**, and the hub's own `*-latest` runners: supports O-14.
- **OmniUnit adoption record** (39 `checks[]`, several applicable rules absent): supports O-5.
- **OmniUnit closed E-1 to E-7 and E-19 to E-20** (for example "knip … removed … 37 unused dependencies"; AX-6 localized names now under test): supports S-4 and S-10. The standards produced real, checkable improvement.
- **OmniUnit's retrieval table** in `docs/CODING-STANDARDS.md`, which lists PT, VW/AX and components as governing: shows that the application had to compensate for the stale hub list (O-1).
- **Unicode-Explorer**: although the brief describes it as not yet adopting, at `57adfc7` it has `STANDARDS-ADOPTION.json` pinning 1.0.1.1 and a `docs/CODING-STANDARDS.md` titled "Adopted Coding Standards". Its record passes the 1.4.1.0 validator, so a stale pin is not a violation. It uses a machine-checked `.architecture-exceptions.json`, showing that checking exceptions by machine is feasible (relevant to O-10 and C-27's "otherwise manual review"). Its repository is also one of the two sources of the "baseline" (O-2).
- **multiCalc**: has not adopted ("standards … not finished"), restates the KR rules locally, and its changelog uses section titles and "CST": supports O-19 and O-20.

---

## 7. Notes on the rubric as a method

- It works. The contract-first framing (baseline, authority map, draft boundary) stopped me from treating `lifecycle/` or the rubric itself as obligations. The requirement for a violating fixture plus a compliant control was the single most productive instruction: O-4 and O-8 would otherwise have been plausible assertions.
- It is too heavy for one pass at this scale (R-2). Twelve criteria and nine scenarios with 19-field records come to well over 100 structured fields. I compacted the records and say so.
- The rating anchors conflate rating and severity (R-2), and the severity vocabulary differs from the brief (R-1).
- R-G is well handled ("rate only the draft track"), but the policy track then has no traceability rating. NA is the honest value.
- There is no guidance on how to rate advisory (SHOULD) rule sets under R-F, which asks about mandatory rules. I rated the KR rules only for precision (R-C).
- Recommendation for hub #65: adopt it with a short-form record, one severity scale, and a fill-in contract block. Keep the fixture rule mandatory.

---

## 8. What I could not verify

- Application-level checkers (OmniUnit's ESLint C-2 and C-3 rules, knip, the axe baseline). I did not install the application's dependencies, so I made no claim about whether they catch a violation in the VIEW or CONTROLLER layers.
- `tests/browser-session/` (a manual, headed-browser test). The 2 skipped session-lock tests (presumably platform-specific). Windows and macOS CI runs.
- `lifecycle/reading-guide.html` (48 KB). I read it only through the lifecycle README.
- GitHub issues (hub #43 to #65, multiCalc issues). I worked offline from files only.
- The hosted profile, the SQL drift check and the RLS test route. The release notes say no application has exercised them, and I could not exercise them either.
- Whether Kotlin's `platform-shell`-only class is intentional (O-12) and whether anonymous hosted stores are in scope (O-6). Both are owner decisions.
- **Strongest argument against my verdict:** the defects I rate as major are mostly small text or validator fixes, and the one heavily exercised profile (TypeScript `single-file`) adopted successfully with honest records. A reviewer could reasonably call the policy track "workable" (2) on R-A, R-C and R-F, and treat my majors as one patch release.
