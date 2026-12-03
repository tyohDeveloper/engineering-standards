# Standards-only council review — first pass (Claude Fable 5.1)

Status: FROZEN 2026-11-07. Independent first pass; no other reviewer output seen.

## Scope, settings, limits

- Object: `policy/` at release `standards-1.0.1.1`, commit `9f00458c2f11e8e057dc987b926b4cf1ec4db43e` (base URL `https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/`, hereafter `HUB/`). Reviewed under `REVIEW-CONTRACT.md` and `rubric.md` (PR #15 at `1225fc1`).
- Read: core, profiles, artifact contract, all bindings, governance, reviews, templates, ADR-0001–0004, `adoption/README.md`, validator and tests, companion snapshots where delegated (baseline §§1–3, 5–7, 9–11, 17–18; standalone-html5; hosted-postgres; platform-model-remote and data-layer by targeted search; wiki-reconciliation). Not read: `adoption/*.json`, application repositories, prior council material.
- Model: Claude Fable 5.1, high effort. Execution: Node v22.23.4 via `npx`, disposable copy at `/tmp/fable-scratch`. No application packages installed, so ESLint/knip/Vitest claims were tested with a standalone model of the prescribed mechanism, not the real tools (stated per result). No external writes; frozen inputs untouched.
- This is a within-Claude council seat; agreement with other seats is not independent confirmation.

## Criterion ratings

| ID | Rating | Confidence | Evidence / challenge |
|---|---|---|---|
| R-A Authority | 2 | medium | Conflict resolved: tag receipt + `coding-core.md`/`profiles.md` status lines + ADR-0004 d1 (“A tagged release commit is the authoritative statement”) govern; `README.md` (“does not yet supersede that wiki”), `standards/README.md` (“proposed”, “six declared dimensions” vs profiles’ “seven”) and `governance/authority-and-release.md` “Present authority” are stale status text, not competing authority. Residual ambiguity on stub bindings → F7. |
| R-B Proportionality | 1 | medium | Granularity (C-11 20 lines) is justified by baseline §3 and has an exception path. Binding mandate (PGlite/Better Auth defaults) collides with C-24 caps with no precedence → F2. Process requirement (device-durable exception with expiry for a profile-defined rule) adds churn without benefit → F2. |
| R-C Precision | 1 | medium | Borderline cases resolved differently by reasonable readers: clock/identifier placement (F4); single-file + `optional-refresh` (F3); “validator” and exceptions-register format (F6). C-6 scope and C-7 taxonomy noted below the cap. |
| R-D Consistency/scope | 1 | medium | Applicability matrix built for Standalone-static (TS/application) vs Packaged-local (TS + Swift shell + SQL schema): class table is usable, but dimension tuples have no compatibility constraints and the §3.1/§3.5 pair is incompatible (F3). |
| R-E Architecture integrity | 1 | high | Traced “export with timestamp”: VIEW→CONTROLLER→PURE→PLATFORM-PURE; bypass via ambient globals in VIEW passes all modeled checks (F5); the clock originates in three different roles depending on which clause is followed (F4). |
| R-F Enforcement honesty | 1 | high | Trace rule→checker→gate: C-25/C-27 name a “validator” that has no target field/file (F6, executed); C-4 claims the C-2 import rule covers ports, which an import rule cannot do for browser globals (F5, executed model). Hub validator honest about its own role. |
| R-G Traceability | NA (policy) / 2 for the general obligations | medium | End-to-end lifecycle is excluded. C-18/C-22/baseline §8.3 assign behaviour tests and acceptance to the application; structural compliance leaving behaviour untested is explicitly app-owned. No standards gap within declared scope. |
| R-H Data/security/failure | 1 | medium-high | §2.5/§3.3 are explicit and avoid false guarantees. §2.2 session recipe can delete live data (F1, executed model); `file://` origin for single-file + session unaddressed (F1). |
| R-I Exceptions | 1 | high | Ordinary exception: C-27 + template, workable. Unrecorded override: compliance review catches (C-27 bullet). Standing binding: §18.3 + template separate it. But the policy itself prescribes an expiring exception for a policy-defined variant and for using its own defaults (F2). |
| R-J Change/compatibility | 2 | medium | Upgrade walk (change C-19 pin rule): release note + adoption re-pin + checker change are all named; AGENTS template points agents at unpinned hub paths (noted below). Stub normativity on adoption unclear (F7). |
| R-K Usability | 2 | medium | Cold start (single-file tool): README → adoption template → core class column → TS binding; 6 lookups, stop at owner approval is clear. Ambiguities hit: `mandatedBindings` field absent, exceptions file name, `profile.shell` absent from §1 table. |
| R-L Templates/examples | 2 | medium | Completed adoption template for synthetic app: validator accepts it; status labels consistent; drift risks: template `exceptionsDocument` vs C-27 `EXCEPTIONS.md`; TS matrix statuses (`CI`, `validator`, `review + tool`) outside the vocabulary the core prescribes. |

## Scenario log

All profiles are hypothetical synthetic tuples. T = tabletop, X = executed standalone mechanism/model.

1. **Small offline tool** (none/single-file/none/none/none; TS application). Governing: §3.1, artifact contract, class column “application”, §3.8. Decision: group K off (`scope = none`), hosted §2.5 does not leak; §3.8 constraints (UUIDs, idempotent writes) apply vacuously. Artifact checks identifiable (§6 table). Result: tabletop-supported. Gap: nothing says `network` must be `none` for single-file (F3).
2. **Durable hosted app** (hosted-durable/hosted-web/sql+json+blob/authenticated/required). User-scoped write: C-10 test in STATE/PURE + §2.5 RLS, both mandatory, distinct and not confused. Failed validation: C-15 at port, C-17 result value. Unauthorized: RLS + app invariant; `authenticated` Identity default named. Migration: §2.5 bullets; backup/restore: “tested restore”. Result: tabletop-supported; “rollback blocks per the baseline” cites a rule the baseline lacks (F2).
3. **Native shell boundary** (device-durable/native-shell/swift). Files/secrets/storage through shell: §3.1 single typed port, C-30 one schema owner, §3.6 Secrets default “OS keychain via the shell”. Domain computation in shell: ADR-0003 class trigger → violation, port it, no exception. Result: demonstrated by text (T). Swift binding is a non-normative stub (F7).
4. **Language-class escape** (Python tooling computing conversion factors into `data/*.json`). ADR-0003 trigger identifies C-5 placement in `tooling` as a violation; Python stub lists “data-preparation utilities” as its purpose. Decision depends on whether precomputing a factor is “domain calculation” — not defined. Result: partially supported (T); logged below the cap.
5. **Green CI with a violation** (X). Fixture: VIEW calls `localStorage.setItem`, `Date.now()`, `fetch` with no import edge; control: VIEW imports a PLATFORM-AMBIENT module. Modeled rules: C-2 boundaries by directory role, TS C-3 globals in PURE/DATA only, TS C-16 `Date` outside PLATFORM-PURE. Result: control fails (`VIEW imports PLATFORM-AMBIENT`); `Date` caught only by C-16; `localStorage` and `fetch` in VIEW pass; PURE→PLATFORM-PURE module reading `new Date()` passes every rule. Linked F4, F5. Limitation: model, not ESLint.
6. **Exception and stale pin** (T + X). Inline suppression: compliance review bullet “unmatched carve-out is a finding (C-27)” — correct. Overdue exception: baseline §11 says CI fails; C-27 says “Check: validator”; hub validator reads neither `EXCEPTIONS.md` nor `.architecture-exceptions.json` (X: record with neither passes). Stale pin: `authority-and-release.md` “Applications pin an approved policy release”; release 1.0.1.1 “need not re-adopt” — not a violation. Linked F6.
7. **Competing rules** (T). PGlite satisfies §3.6 default but exceeds C-24’s 5 kB; path: §9.2 exception “with measured before/after gzip numbers” — exists but permanent (F2). Large pure function whose split worsens clarity: C-11 + baseline 3.1 “extract a helper first… may remain in the same file” gives a path; no exemption invented.
8. **Business change** (T). Assessed only for assignment: C-22, C-18, baseline §8.3 assign behaviour tests and acceptance to the application; architecture review checks profile match. Clear. Lifecycle artifacts: NA by contract.
9. **Interrupted change** (T + X). Hosted failed migration: SQL stub “one transaction where Postgres allows”, §2.5 apply-before-traffic; device-durable: backup/restore §2.4 — explicit. Interrupted session on iOS (process kill, `sessionStorage` lost): §2.2 says the session survives, but the launch rule deletes every other session (F1, X).

## Standalone experiments

- **E1 hub validator** (`tools/validate.mjs`, read before run). Baseline copy: validate exit 0, 14/14 tests pass. Synthetic schema-2 records alongside the frozen ones: control passes; negative control (`compute: kernel`) fails “Reserved profile.compute”. Accepted without complaint: hosted-durable + single-file + network none; single-file + optional-refresh; state none + store sql+json; hosted-durable + identity none; `swift:platform-shell` + `sql:schema` stubs; a hosted record with no `mandatedBindings` and no exceptions document. Consistent with §5; relevant to F3, F6, F7.
- **E2 boundary model** (scenario 5). Results above.
- **E3 §2.2 model**: tab A creates S1, writes; fresh tab B launches without identifier → creates S2, deletes S1 while A is open. Duplicate-tab variant (copied `sessionStorage`) does not delete.

## Decision-driving findings

### F1 — Session launch rule deletes other live sessions

- Track: policy. Criteria: R-H, R-E. Kind: safety gap (unsafe recipe). Severity: critical (credible data loss within declared scope; the data is session-class working data, which bounds it). Status: confirmed on literal reading. Confidence: high that the text prescribes it; medium on severity because session data is by definition not durable.
- Scope: every `state = session` application (Standalone session profile, single-file or native-shell).
- Evidence: `HUB/standards/profiles.md` §2.2: “A session identifier is held in tab-scoped storage (`sessionStorage` or shell equivalent)… On launch without a session identifier, the application creates one and deletes all other sessions' data.”; guarantee: “Data survives reloads… and switching away from the window or app”; iOS: “ending the session only by the end action or idle limit, not by process death.” Verification list omits a fresh second tab and `file://`.
- Failure case: E3. Tab A live with unsaved output; user opens the app in a new tab/window (no `sessionStorage`), or iOS kills and relaunches the process and the tab-scoped identifier is gone. Expected: A’s data intact. Actual per text: deleted. Second omission: §2.3 excludes `file://` for `browser-local` “because origin handling is inconsistent across browsers” and §3.1 requires shells to use a custom origin “so storage has a fixed origin”, but single-file + session (whose companion page makes `file://` “a first-class requirement”) is silent on origin.
- Consequence: user loses working data by a routine action; the iOS clause promises what the launch rule defeats.
- Strongest contrary reading: “other sessions” means ended sessions; the Web Lock proves liveness, so an implementer would skip locked sessions. Why it fails: the text never says so and lists lock and cleanup as separate rules; two implementers diverge, and the iOS case has no lock holder after a kill.
- Smallest correction (policy change): “deletes other sessions whose lock is not held and whose idle limit has passed”; for process-kill platforms require the shell to persist the identifier; state `file://` origin assumptions for single-file + session. Alternative: drop deletion from launch and make it an idle-sweep; tradeoff: storage growth.
- Verification: add fresh-tab, relaunch-after-kill and moved-file cases to the §2.2 manual procedure; a model like E3 as a fixture. Adoption impact: none existing in scope; future session adopters. Owner decision: accept the liveness rule and the `file://` position.

### F2 — Policy-defined behaviour routed through expiring exceptions

- Track: policy. Criteria: R-I, R-B, R-D. Kind: contradiction + unjustified burden. Severity: major. Status: confirmed. Confidence: high.
- Evidence: `profiles.md` §2.4: forward-only migrations “…This replaces the hosted rollback-block rule; the exception is recorded per §11 with owner and expiry”; §2.5: “Migrations with rollback blocks per the baseline” (the baseline contains no rollback rule; the hosted page says “a documented rollback path even if not automated”); `bindings/sql.md` repeats both. Versus `templates/EXCEPTIONS.md`: “Standing org-mandated bindings… are not expiring policy violations”; `AGENTS.md`: “Do not convert standing mandated-binding reviews into expiring exceptions”; baseline §11: exceptions expire and CI fails. Second instance: C-24 “Shipped runtime libraries add ≤ 5 kB gzip each and ≤ 20 kB gzip cumulative per release” while §3.6 makes PGlite the default `Store` (ADR-0002: “a multi-megabyte WASM payload”) and names Better Auth/CASL/argon2 for `authenticated`.
- Failure case: synthetic Packaged-local app. §2.4 rule is bound to its own state value; the rollback rule is bound to `hosted-durable` only, so there is no violated clause to cite in the “Policy reference: exact violated section” field; yet an expiring exception is mandatory and can never be retired. Using the default `Store` likewise needs a §9.2 exception at every release.
- Consequence: perpetual renewal churn; the exceptions register stops distinguishing real departures; reviewers must invent what is being excepted.
- Contrary reading: ADR-0002 d3 is a one-time hub-level decision with a 2027-04-30 review, so this is a standing binding by another name. Why it does not resolve: the normative text (§2.4, SQL stub, release note “triggers the migration exception record”) places it per application with “owner and expiry”, and C-24 has no carve-out for hub defaults.
- Smallest correction (clarification for §2.4: delete the exception sentence, fix the “per the baseline” attribution; policy change for C-24: scope caps to browser-delivered code and exempt hub-named defaults or set per-profile budgets). Alternative: keep caps, add a hub-level standing-binding manifest; tradeoff: another artifact.
- Verification: text review; a synthetic Packaged-local adoption record needs zero exceptions to comply. Adoption impact: removes future records. Owner decision: profile-level budgets and whether PGlite’s size is an accepted standing cost.

### F3 — No compatibility constraints across dimensions

- Track: policy. Criteria: R-D, R-C. Kind: contradiction/ambiguity. Severity: major. Status: confirmed. Confidence: medium (realistic tuples), high (text).
- Evidence: `profiles.md` §1 “Rules bind to dimension values. Named profiles (§4) are shorthands only”; §3.1 “no network APIs… apply to every `single-file` artifact regardless of `state`”; §3.5 `optional-refresh`: “remote calls only add or update”; §5 “Hub check: presence and allowed values”; ADR-0002 d2 “a new combination is covered without a new profile”.
- Failure case: `single-file` + `optional-refresh` (a one-file tool refreshing rates). Reader A: §3.1 forbids `fetch`; reader B: a declared dimension value cannot be dead, so §3.5 governs. E1 shows the hub accepts this and also hosted-durable + single-file, state none + store sql, hosted-durable + identity none — tuples with incompatible or vacuous obligations and no precedence.
- Consequence: contradictory directives delivered via the AGENTS template (“apply them without re-deriving”); the “covered without a new profile” claim is false for part of the space.
- Contrary reading: unsupported combinations are not defects (rubric). Why it does not resolve: the standard never declares any tuple unsupported; the defect is the missing boundary, not the lack of support.
- Smallest correction (clarification where derivable, policy change where chosen): a §1.1 “implied constraints” list (single-file ⇒ network none, store ∈ {none, blob-only}; hosted-durable ⇒ packaging hosted-web, identity ≠ none; state none ⇒ store none) and the same table in `validate.mjs`. Tradeoff: slightly less open tuple space.
- Verification: E1 fixtures become validator tests (incompatible fails, control passes). Adoption impact: none unless a record is incompatible. Owner decision: which tuples are intended.

### F4 — Clock and identifiers have three role homes

- Track: policy. Criteria: R-E, R-C. Kind: contradiction. Severity: major (undermines the determinism guarantee C-3 is meant to protect). Status: confirmed. Confidence: high.
- Evidence: `profiles.md` §3.6 “Clock, identifiers | PLATFORM-PURE binding (§18)”; `coding-core.md` C-4 “…clock and identifiers are accessed through typed interfaces” (ports; TS C-4: “implementations are PLATFORM-AMBIENT”); baseline 1.8 “PLATFORM-AMBIENT symbols (salts, `randomUUID()`…) are importable only from CONTROLLER, exactly like `Date.now()`”; TS C-16 “`no-restricted-globals` on `Date` outside PLATFORM-PURE”.
- Failure case: E2 fixture: PLATFORM-PURE `nowUtcIso()` reads `new Date()`; PURE imports it (permitted by 1.8); every modeled rule passes; PURE is no longer deterministic. Expected under C-3: injected time only.
- Consequence: a faithful implementer of the TS binding reintroduces ambient time into PURE under green checks; reviewers disagree on where `now()` and UUID generation live.
- Contrary reading: PLATFORM-PURE holds the library (formatting, v7 construction) while CONTROLLER supplies `now` and entropy. Why it partly resolves: that is the coherent design, but no clause states it, and TS C-16 contradicts it by permitting `Date` only in PLATFORM-PURE.
- Smallest correction (clarification): one sentence in §3.6/C-16: “reading the clock and drawing entropy are PLATFORM-AMBIENT (CONTROLLER-only); the deterministic library surface is PLATFORM-PURE”; TS C-16 restricts `Date` outside PLATFORM-AMBIENT/CONTROLLER. Tradeoff: none material.
- Verification: E2 fixture flips to a failure. Adoption impact: lint config change for adopters. Owner decision: confirm the split.

### F5 — Ports are “covered by the import rule”, but browser facilities are globals

- Track: policy. Criteria: R-F, R-E. Kind: enforcement gap (verification mismatch). Severity: major. Status: confirmed by model. Confidence: high on mechanism; medium on consequence.
- Evidence: C-4 “Check: review-checked; import rule in C-2 covers the mechanism.”; TS C-3 globals list “scoped to PURE and DATA directories via overrides”; C-19 “Enforcement scope covers the whole application, widest where violation is most likely (views, controllers), never only the already-compliant layer”; §5 “Application checks: import direction for ports”.
- Failure case: E2: VIEW uses `localStorage`/`fetch`; no import edge; passes. Control import caught.
- Consequence: the layers C-19 names as most likely to violate are the ones the prescribed mechanism does not scan for ambient platform access; the “tool-checked” label on the port mechanism is unearned for TS.
- Contrary reading: C-4 is honestly “review-checked”, and the artifact CSP (`connect-src 'none'`) blocks `fetch` for single-file. Why it does not resolve: the clause still asserts the import rule covers the mechanism; CSP does not cover storage or hosted profiles; C-19 demands tool scope over views/controllers.
- Smallest correction (clarification of C-4 wording; policy change to TS C-3): apply the restricted-globals list application-wide except PLATFORM-AMBIENT directories. Tradeoff: more exceptions in CONTROLLER until ports exist.
- Verification: E2 fixture fails, control still fails, a PLATFORM-AMBIENT adapter passes. Adoption impact: lint widening. Owner decision: accept wider scope.

### F6 — “Validator” check modes with no target

- Track: policy. Criteria: R-F, R-I. Kind: enforcement gap + ambiguity. Severity: major (two mandatory rules, C-25 and C-27, have no honest verification mode). Status: confirmed. Confidence: high.
- Evidence: C-25 “Check: tool-checked by the validator against the adoption record.”; C-27 “recorded in `EXCEPTIONS.md`… Check: validator.”; TS C-25 “Adoption record `mandatedBindings`”; TS C-27 “`EXCEPTIONS.md`”; `templates/STANDARDS-ADOPTION.json` has no `mandatedBindings` key and sets `"exceptionsDocument": ".architecture-exceptions.json"`; baseline §11 puts expiring exceptions in “machine-checkable `.architecture-exceptions.json`”; `templates/EXCEPTIONS.md` is Markdown; `validate.mjs` reads neither (E1).
- Failure case: hosted synthetic record without any mandated-binding declaration or exceptions file passes the only “validator” that exists. An adopter who writes the Markdown register has no expiry mechanism; one who writes JSON contradicts C-27’s file name.
- Consequence: overdue exceptions and binding drift are detectable only by human review while the core labels them tool-checked.
- Contrary reading: “validator” means the application’s §18.2/§11 CI check. Why it does not resolve: C-25 says “against the adoption record”, which has no such field, and C-27’s named file is not the machine-checkable one.
- Smallest correction (clarification): C-25 → “tool-checked by the application’s `.architecture-bindings.json` CI check (§18.2); hub validator checks the record lists the manifest”; C-27 → name `.architecture-exceptions.json` as the checked register and `EXCEPTIONS.md` as its human view, or add a `mandatedBindings` field and a validator check (policy change).
- Verification: validator negative test for a record lacking the field; template field present. Adoption impact: records gain a field. Owner decision: which artifact is canonical.

### F7 — Stub bindings become “normative when adopted” without a release step

- Track: policy. Criteria: R-A, R-J. Kind: ambiguity. Severity: minor-to-major (major if a shell/SQL adoption occurs before completion). Status: confirmed textual conflict. Confidence: medium.
- Evidence: stubs: “Not normative. Becomes a proposed binding when the first component in this language is adopted… Rule matrix: To be completed.”; ADR-0003 d5: “draft stubs that become normative when the first component in that language is adopted”; release 1.0.0.0: “remain non-normative until adopted”; core: “Each binding file declares its class and lists every `C-n`”; `versioning.md`: “Do not tag an unapproved policy as authoritative”; E1: validator accepts `swift:platform-shell` and `sql:schema` today.
- Failure case: Packaged-local adoption at 1.0.1.1. Is the Swift binding normative (ADR), proposed (stub), or absent? Which document supplies check modes for mandatory C-2/C-3/C-15/C-17 in Swift? The class column gives obligations, not verification.
- Consequence: an adopter can pin a release whose governing binding for its language is a file that says it is not normative and has no matrix; adoption-triggered normativity bypasses the release workflow.
- Contrary reading: ADR-0003 “a binding written without a consumer would be untested policy” is deliberate, and the adoption record’s `checks` carries verification. Why it partly resolves: workable in practice, but the status transition is still undefined and the hub validator cannot tell a completed binding from a stub.
- Smallest correction (clarification): state that adopting a stub language requires completing its matrix in the same or a preceding release; validator rejects bindings whose file contains “To be completed” unless the record flags a pilot. Tradeoff: release before first shell adoption.
- Verification: validator test. Adoption impact: future only. Owner decision: pilot allowance.

## Other observations (below the cap; not decision-driving)

- C-6 “One export per file (baseline §3.2)” generalises a rule the baseline scopes to PURE (“Rule 3.2 — One export per file (PURE)”); applied to VIEW/CONTROLLER it forces type-and-function exceptions everywhere. Clarify scope.
- C-7’s four state classes cite baseline §2, which has five different ones; profiles §2 adds a third “state” vocabulary.
- “Domain calculation” is undefined for `tooling` data preparation (scenario 4).
- TS matrix statuses (`CI`, `validator`, `review + tool`) fall outside the core’s declared vocabulary.
- AGENTS template directs agents to `standards/profiles.md` “of the hub” without the pinned tag; CODING-STANDARDS template says the tag wins — align.
- Status drift (housekeeping): `README.md` authority paragraph, `standards/README.md` “proposed”/“six”, `authority-and-release.md` “Present authority”.

## Verdict (standards only)

**Revise before pilot** for the `state = session` material (F1 is a credible data-loss recipe, rating 0 on that clause); the rest of the package is **Ready for bounded pilot** once F2–F6 are isolated: all are text or configuration corrections with clear owners and small tests, none requires new tooling or documents. Not release-ready under the rubric gate because major findings are unresolved and R-G/stub bindings carry NA/medium items. This verdict says nothing about any application.

## Strongest contrary interpretation of the verdict

The owner could reasonably read F1 as a drafting slip in a class no application yet uses, F2 as an already-made owner decision with a review date, F3 as deliberate openness, F4/F5 as TypeScript-binding wording rather than core design, F6 as a naming mismatch with the real check living in application CI, and F7 as intentional pilot-first binding development. On that reading the package is a coherent, unusually honest standard with a thin set of wording fixes, and the correct verdict is “Ready for bounded pilot” across the board with F1 corrected in the same pass. I do not adopt that reading because F1 is prescribed behaviour, not wording, and because F4–F6 cause a faithful implementer to pass checks the standard labels as protecting determinism and exception expiry. Confidence in the overall verdict: medium.
