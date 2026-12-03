# Decision brief: engineering-standards 1.4.1.0

## Verdict

- Policy track: ready for a bounded pilot, limited to the scope already in use. That scope is a TypeScript `application` binding, `single-file` packaging, `state` of `none` or `session`, no store, no identity and no network. Nobody found a blocker.
- The policy is not ready for an owner release decision across its declared scope. Ten major findings are confirmed.
- Keep these routes out of the pilot until their findings are resolved:
  - schema-version-1 records (F-3)
  - OS session resume (F-4)
  - hosted identity (F-5)
  - SQL pushdown (F-10)
- Lifecycle draft: the review is incomplete. A worked handoff example is needed before the next design stage (F-27).
- Rubric (#65): adopt after edits, mainly one severity scale and an intake check of the packet against the repositories.

All changes below apply going forward. No dated record is rewritten, and rule text stays generic.

## Decisions that need the owner

### D-1 Where the cited baseline sections live (F-2, F-1), priority high
Question: normative rules cite "baseline §n", but the snapshots holding those sections are declared non-binding and are not identical.
- A. Extract the cited sections into one normative file under `standards/` and cite them by rule ID.
- B. Name one snapshot as normative for cited sections only, and add the carve-out to `docs/history/README.md`.
- C. Inline the few numbers cited (20 lines, the limits, the exception fields) into the rules and drop the baseline references.

Recommendation: A. It ends the dependency on history and keeps the wording. C is acceptable if the cited material stays small.

### D-2 Cutoff for schema-version-1 records (F-3), priority high
Question: from which pin must a record be version 2?
- A. Accept version 1 only for pins at or before 1.0.0.0, the release that introduced version 2.
- B. Choose a later cutoff that the owner names.
- C. Reject version 1 entirely, and re-issue any remaining version-1 records.

Recommendation: A. It honors ADR-0002's "existing records remain valid" and closes the bypass for new records.

### D-3 Identity for hosted durable data (F-5), priority high
Question: may a `hosted-durable` application declare `identity = none`?
- A. No. The validator rejects the combination.
- B. Only behind the §2.5 access gate, with the gate rule extended to `identity` of `none`.

Recommendation: A. `seeded-owner` already covers the single-owner case.

### D-4 Granularity and counting (F-7), priority high
Question: should type-only exports count against C-6, and how are function lines counted?
- A. Exempt type-only exports beside their function from C-6. Define C-11 counting as body lines excluding blank lines and comments, and make the TypeScript mechanism match.
- B. Keep the rules, but define the counting in tool terms and accept the exceptions.
- C. Option A, and also revisit the PURE and CONTROLLER file limits.

Recommendation: A. The limits stay, and the main source of recurring exceptions is removed. Do C only if pilot data supports it.

### D-5 Class of tests, scripts and in-repo tooling (F-8), priority high
Question: which class do tests and build scripts written in an application language take?
- A. Tests take the class of the code they test. Build scripts and checkers take `tooling`. The TypeScript binding declares both classes.
- B. Everything in an application language is `application` class, and tests and scripts are explicitly exempt from the granularity rules.

Recommendation: A.

### D-6 Mobile and language scope boundary (F-9), priority medium
Question: is native-UI mobile in scope, and when may a stub binding be used?
- A. State that iOS and Android ship as `native-shell` around the web application, and that native-UI mobile apps need an ADR. Stubs may be declared, with core-class minimums, until promotion.
- B. Add a native mobile packaging value and an `application` class for Swift and Kotlin now.

Recommendation: A. It matches the owner's requirements file.

### D-7 SQL-side domain formulas (F-10), priority medium
Question: is a domain formula evaluated in a query a C-27 exception or a class-boundary violation?
- A. Query expressions issued by MODEL code are `application` class. The TP-3 exception path stands, with the C-46 equality test.
- B. Forbid SQL-side formulas and remove the TP-3 exception path.

Recommendation: A. It is the more workable rule for data volume, and C-46 already controls drift.

### D-8 Standing variants instead of expiring exceptions (F-13), priority high
Question: how should a variant that the hub itself prescribes be recorded?
- A. Add a standing-variant declaration with a yearly review, modeled on bindings. Apply it to device-durable forward-only migration, and restore the source-selection shim allowance in TS-7.
- B. Keep exceptions, but allow an expiry of "standing" for hub-prescribed variants.

Recommendation: A. It is consistent with the AGENTS.md rule against converting standing reviews into expiring exceptions.

### D-9 Personal-data rules (F-14), priority medium
- A. Add a minimal set for `authenticated` and multi-user profiles: per-user export and deletion, a retention statement, and no personal data in logs.
- B. Defer until the first `authenticated` adopter, and add a reserved-section note now.

Recommendation: B now, then A before any `authenticated` pilot.

### D-10 Does the hub's own CI follow application CI rules? (F-15), priority medium
- A. Yes, for runner pinning: pin the three OS images.
- B. No. State that C-19 binds applications, and document why the hub floats.

Recommendation: A. The lock tests are OS-sensitive, which is the reason the rule exists. Also split C-19 into separately checkable items.

### Lower-priority decisions
- D-11 Pre-code adoption (F-17), priority low. Either allow an empty `bindings` list with a pre-code flag, or document that adoption waits for code. Recommendation: document that adoption waits for code.
- D-12 Hosted operational mandates by exposure (F-25), priority low. Either tier the pooler, KV and bot-protection requirements by public versus gated, or keep them uniform. Recommendation: tier them.
- D-13 Browser-support policy (F-28), priority low. Either a generic evergreen or Baseline target, or none. Recommendation: a generic target.

## Changes that need no decision

### Batch 1, suggested 1.4.2.0 (smaller substantive fixes)
- F-4: make the lock-identity retry defer to the resume rule.
- F-12: use `no-restricted-properties` for `Math.random` and add a fixture; specify the C-10 check as a test-runner listing.
- F-6: correct the adoption.md claim; validate `checks[].requirement` IDs; require `memoryUnsafe` for C and C++ bindings; `state none` implies `store none`; extend the `required` list.
- F-11: move Drizzle out of the neutral Store contract.
- F-29: "hub default binding" in both port tables.
- F-23: add an input-side LLM rule for untrusted prompt content and model-triggered actions.

### Batch 2, suggested 1.4.2.1 or folded into Batch 1 (copy only)
- F-1: correct the README, AGENTS.md and standards/README lists and statements, fix the stale path, and use one status word for KR.
- F-2 (partial, independent of D-1): qualify every bare "§n" and add PURE-CORE to C-1.
- F-19: document that tags must be fetched, and make the error message name the remedy.
- F-21: relative link in the durable-state model.
- F-24: C-2 written as "may import".
- F-16: define `applicationCommit` without self-reference; add the datastore-ownership template and an access-class section.
- F-20: one example each for KR-4, KR-5 and KR-16.
- F-18: document that current record-shape rules apply to all pins.

### Batch 3, suggested 1.5.0.0 (multi-file process change, after decisions)
- D-1 baseline extraction, D-8 standing variants, D-5 classes, D-4 counting, D-2 and D-3 validator constraints, D-7 TP-3 wording.

### Process, going forward
- A release checklist item that compares added rule IDs with the release note and the version component, and closes "Unreleased" at tagging (F-26).
- Rubric #65: one severity scale, an intake check of the packet against the repositories, and a short-form path (RB-1 to RB-4).
