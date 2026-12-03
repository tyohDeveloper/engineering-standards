# Standards-only council: first-pass report (Opus seat)

Status: frozen first pass, 2026-11-07. Reviewer: Claude Opus 5.5, within-Claude council, high-effort instruction (sampling settings not exposed to the reviewer). No other review, older council material, application repository or `policy/adoption/*.json` record was read. Nothing in `policy/` was modified.

## Scope and limits

- Object: `policy/` at `standards-1.0.1.1`, commit `9f00458c2f11e8e057dc987b926b4cf1ec4db43e` (tag receipt confirms tagger and merge). Immutable links below use `https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/<path>` (abbreviated `@9f00458/<path>`); every quotation was checked against the local frozen tree, not fetched.
- Read: README, AGENTS, PROJECT-CONTEXT, `standards/*` (all bindings), `governance/*`, `reviews/*`, `templates/*`, `adoption/README.md`, ADR-0001..0004 and W-0001, releases, CHANGELOG, `tools/validate.mjs`, `tests/validate.test.mjs`, the hub workflow; baseline and wiki snapshots where normative text delegates to them.
- Execution: Node v22.23.4 via `npx`, in `/tmp/opus-scratch` only. The scratch copy deletes `adoption/*.json` and unlinks the three references to them (scratch only), so no real adoption record was parsed. No ESLint or application packages were installed; checker claims about TypeScript lint rules are tabletop.
- External claim used: sessionStorage is "partitioned by both origin and browser tabs" and "Opening a page in a new tab or window creates a new session" ([MDN sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage)).

## Standalone experiments

| ID | Mechanism | Fixture | Result |
|---|---|---|---|
| X0 | Hub suite, sanitized copy | unchanged | `validate` exit 0; `npm test` 14/14 pass (control) |
| X1 | Validator, C-25 claim | v2 record with no `mandatedBindings`; with `mandatedBindings: "anything at all"` | both exit 0 |
| X2 | Validator, C-27 claim | `exceptionsDocument` pointing to a missing file plus an exception that expired in 2020 | exit 0 |
| X3 | Validator, C-29 declaration | `browser-local` + `single-file` + `sql+json` + `authenticated` + `required` | exit 0 (consistent with the declared "presence and allowed values" scope) |
| X4 | Validator, pin | `policyVersion: "7.7.7.7"`, arbitrary commit | exit 0 |
| X5 | Validator, compat | schema-1 record, no profile | exit 0 (intended) |
| X6 | Validator, negative control | `compute: "kernel"` | exit 1, `Reserved profile.compute` (correct reason) |
| X7 | Session recipe model (§2.2) | tab A writes data; user opens a new tab B | literal recipe: A's data LOST; lock-aware variant: PRESENT |
| X8 | Device-durable migration model (§2.4), real filesystem | kill mid-migration at blob 2, relaunch | literal recipe: good backup overwritten by half-migrated state, blobs 0–1 migrated twice (`v2:v2:`); guarded variant (in-progress marker) recovers; ordinary-failure control restores correctly in both |

X7 and X8 are models of the prescribed recipes, not browser or PGlite runs.

## Criterion ratings

| ID | Rating | Confidence | Evidence |
|---|---|---|---|
| R-A Authority | 2 | High | ADR-0004 decision 1 ("A tagged release commit is the authoritative statement") and decision 4 (a pinned 2.2 copy "governs that application until it adopts") settle release vs branch vs snapshot vs pinned copy. Remaining stale labels are resolvable by that precedence: README "does not yet supersede that wiki"; `standards/README.md` calls core/profiles "proposed" and cites "C-1–C-29" and "six" dimensions; ADR-0002/0003 "Not yet part of a normative policy release"; ADR-0004 still "Proposed". |
| R-B Proportionality | 1 | Medium | Challenged three things. The 20-line limit (C-11) is justified, with an exception path, so no defect. The binding mandate under C-24 against C-25 leads to F4. The process requirement (expiring exceptions for standing hub variants) also leads to F4. Separately, §2.5 turns conditional source guidance into unconditional obligations (O-1). |
| R-C Precision | 1 | High | F6 (which baseline sections are incorporated), F7 (what counts as "domain calculation" in tooling), and C-27, whose title says "expiry" while its body says "review date". |
| R-D Consistency | 1 | High | F1: the TypeScript binding's C-2, core C-43, baseline §1 and profiles §3.6 disagree on PURE→PLATFORM-PURE imports and where the clock sits. Matrix in S1/S2: §3.8 "apply to all applications now" demands database-enforced integrity even for profiles §3.1 forbids a database engine (O-3). |
| R-E Architecture integrity | 1 | Medium | Single-sourcing (C-5) and dual scoping (C-10 plus RLS) protect behaviour. F1, however, gives a sanctioned path for clock/UUID-v7 reads to reach PURE with all named checks green. |
| R-F Verification honesty | 1 | High | F5 (executed X1, X2). C-23 is "tool-checked by C-3 mechanisms", but the TypeScript C-3 rules are "scoped to PURE and DATA directories", so tests are not covered (O-4). The hub validator's own claims (`profiles.md` §5, README) are accurate (X3, X6). |
| R-G Behaviour traceability | 2 | Low–medium | C-22 requires test names to "carry the identifier of the rule or feature under test", which gives a generic trace hook. Business requirements are app-owned; the lifecycle is excluded. Whether per-flow e2e tests (baseline 8.3) still bind is unclear (F6). |
| R-H Data/security/failure | 1 | High | Hosted guarantees are well assigned (RLS plus C-10, a separate service role, environment separation, C-31, access gate). The session recipe destroys live data (F2), and device-durable migration has no interruption path (F3). |
| R-I Exceptions | 1 | High | Strong design: §18.3 separation, the carve-out prompt in `templates/EXCEPTIONS.md`, and the non-exceptable class trigger. But hub-imposed variants are routed into app-level expiring exceptions (F4). |
| R-J Change/adoption | 2 | Medium | Schema-1 records stay valid (X5). Release notes state adoption effects ("others pin at their next adoption" for C-19). The validator does not resolve a pin to a release (X4), which is acceptable as declared. F6 makes the upgrade delta partly indeterminate. |
| R-K Usability | 2 | Medium | The `AGENTS.application.md` directive block gives a cold-start path and stop boundaries ("Reviews do not authorize remediation"). The cost is reading core, profiles, binding, and baseline sections cited by number, plus the stale labels above. |
| R-L Templates | 2 | Medium | The templates are mostly faithful. However, the adoption template has `exceptionsDocument: ".architecture-exceptions.json"` while C-27 and the TypeScript binding name `EXCEPTIONS.md`, and it has no `mandatedBindings` field although the binding's C-25 row checks "Adoption record `mandatedBindings`" (F5). |

## Synthetic scenarios

| # | Scenario and profile | Decision and clauses | Mode / outcome |
|---|---|---|---|
| S1 | Small offline tool: `none/single-file/none/none/none` | Applicable: profiles §3.1 (CSP, no network APIs), the artifact contract's six assertions, TS-6 stack, every application-class core rule; group K excluded by §3.7 `scope = none`; C-10 tests apply only to "any `identity` other than `none`" (§5). Leaks: §3.8 idempotent writes and database integrity are vacuous; whether "Identifiers are UUIDs" (C-16) covers data keys or only entity IDs is unclear. | Tabletop, supported with O-3 |
| S2 | Durable hosted app: `hosted-durable/hosted-web/sql+json+blob/seeded-owner/required` | User-scoped write: `user_id` (§3.3), C-10 invariant, RLS (§2.5). Failed validation: C-15. Unauthorized request: access gate (§2.5, §3.3). Migration: §2.5. Backup/restore: "tested restore". Database checks and app invariants are kept distinct ("Storage-layer security is additional, never the sole mechanism"). "Rollback blocks per the baseline" points at text the baseline lacks (F4). | Tabletop, supported |
| S3 | Native shell | File, secret and storage access through ports (§3.6) and "one typed message port (C-30)". Domain computation in the shell is prohibited: the platform-shell class is limited to "PLATFORM-AMBIENT and entry", and the class trigger requires porting, "not by exception". Clear, though the Swift binding is a draft stub, so mechanisms are open. | Tabletop, demonstrated decision |
| S4 | Language-class escape | Relabelling runtime domain code as tooling is caught by the trigger. But legitimate data preparation also meets the baseline §1.6 definition of computation (F7). | Tabletop, failed (ambiguous) |
| S5 | Green CI with a violation | Hub level: `mandatedBindings` absent, garbage, or an expired exception: green (X1, X2); reserved value: red (X6). App level: a PLATFORM-PURE `now()` passes TypeScript C-16 ("`Date` outside PLATFORM-PURE" is the only ban) and reaches PURE (F1). | X1/X2/X6 executed; F1 tabletop |
| S6 | Exception and stale pin | Inline suppression: needs a register entry ("Adoption is not complete while an inline carve-out lacks an entry"). Overdue exception: baseline §11 says "CI fails", C-27 says "review date" (F4/F6). Older pin: ADR-0004 decision 4 says not a violation, and latest policy is not imposed. | Tabletop, partially supported |
| S7 | Competing rules | A mandated library above 5 kB gzip: C-25 against C-24; the only route is baseline 9.2, "Exceeding either ceiling requires a §3.7 exception", which expires, for a standing mandate (F4). A large pure function: C-11 hard limit plus a §3.7 exception; the path is explicit and not a defect. Licensing: the C-24 permissive list is stricter than C-26 "compatible"; a binding may tighten, so the result is clear. | Tabletop, partially supported |
| S8 | Business change | C-22 test naming plus baseline 8.3 (if incorporated) give the hooks. Requirements and acceptance are app-owned; the excluded lifecycle is not required. | Tabletop; R-G rated on the current standards only |
| S9 | Interrupted change | Hosted: migrations "applied automatically before the application accepts traffic", transactional per the SQL stub. Jobs: "Resumable from checkpoint … cancellation". Network: `optional-refresh` stays readable offline. Session: iOS process death is documented. Device-durable: no interruption rule (F3). | X8 executed (model); otherwise tabletop |

## Decision-driving findings

### F1: Clock and UUID v7 are classed as PLATFORM-PURE, and PURE's access to PLATFORM-PURE contradicts itself

- Track: policy. Criteria: R-D, R-E, R-F. Kind: contradiction. Severity: major. Status: confirmed (textual). Confidence: high; all clauses are normative or cited as the role source.
- Evidence:
  - `@9f00458/standards/profiles.md` §3.6: the row "Clock, identifiers | PLATFORM-PURE binding (§18) | UTC; UUID v7", while "Core code (PURE, STATE, DATA) imports none of them".
  - `coding-core.md` C-3: "No clock, randomness"; C-43: "a PURE module that … calls the mandated binding satisfies this rule".
  - `bindings/typescript.md`: C-2 "PURE and DATA import only PURE/DATA"; C-16 "`no-restricted-globals` on `Date` outside PLATFORM-PURE"; C-42/43 "`Intl` wrappers in PLATFORM-PURE".
  - Baseline line 69: PLATFORM-PURE "importable from PURE"; baseline 1.8: "`randomUUID()` … importable only from CONTROLLER".
- Failure case: (a) A PLATFORM-PURE `now()` wrapping `Date` complies with TS C-16 and the §3.6 row, and the baseline makes it importable from PURE, so PURE reads the clock and no named check fails. (b) Under the TypeScript C-2 rule, the C-43-sanctioned PURE→`Intl`-wrapper import fails lint. One implementer forbids PURE→PLATFORM-PURE; another permits it; both cite governing text.
- Consequence: determinism (C-3, C-23) is unprotected exactly where the rules claim to protect it, or a compliant pattern is rejected.
- Strongest contrary reading: "PLATFORM-PURE binding" in §3.6 refers to the library (Temporal, `uuid`) whose deterministic symbols are allowlisted per symbol (snapshot: "Split by symbol, not by package"). `now()`/`v7()` would then never be allowlisted.
- Does it resolve the case? Partly. The symbol split lives in a superseded wiki snapshot. The normative §3.6 row explicitly names "Clock" and "UUID v7" (both ambient), and ADR-0002 decision 4 says "clock and identifier generation are PLATFORM-PURE bindings".
- Smallest correction: in §3.6, make `Clock` and identifier generation PLATFORM-AMBIENT ports with values injected into PURE. Keep PLATFORM-PURE for allowlisted deterministic symbols. TS C-2: PURE may import allowlisted PLATFORM-PURE symbols. TS C-16: `Date`/`Temporal.Now`/`v7` only in the clock/id adapters.
- Clarification or policy change: a policy change, since it amends ADR-0002 decision 4, although it restores baseline 1.8 intent.
- Alternative: keep the row and add "generation is AMBIENT" (same effect, more prose).
- Verification after correction: a synthetic lint fixture where PURE imports the clock adapter (must fail) and PURE imports an allowlisted formatter (must pass).
- Migration impact: TS rows C-2/C-16; adopters remap clock modules.
- Owner decision: amend ADR-0002 decision 4.

### F2: The session-class recipe deletes a live session when a new tab opens

- Track: policy. Criteria: R-H, R-C. Kind: safety gap (unsafe recipe). Severity: critical under the rubric's "credible data loss" definition. Status: confirmed in model X7. Confidence: high on the text; external sessionStorage behaviour from MDN.
- Evidence: `@9f00458/standards/profiles.md` §2.2: "On launch without a session identifier, the application creates one and deletes all other sessions' data." The guarantee says data "ends on any of: the window or tab closes …, an explicit end action …, or an idle limit". The lock applies only to "One writer per session".
- Failure case: tab A has 40 minutes of work. The user opens the app in a new tab, which starts with empty sessionStorage. Tab B creates S2 and deletes S1. Tab A, never closed, loses its data on reload. Expected: S1 survives. Actual (X7): lost.
- Consequence: user working data is destroyed in violation of the class's own stated lifetime. The manual verification procedure (reload, navigation, app switch, close, duplicate tab) does not exercise a new tab.
- Strongest contrary reading: "other sessions" means abandoned sessions, and an implementer would naturally skip those holding a Web Lock.
- Does it resolve the case? No. The text says "all", and the lock rule is scoped to one session. A faithful implementer deletes the live session.
- Smallest correction: "deletes the data of other sessions whose lock can be acquired (no live writer)", and add "new tab during an active session" to the verification procedure.
- Clarification or policy change: a clarification of ADR-0002's "explicit end conditions" intent.
- Alternative: idle-limit-only cleanup (storage lingers after crashes).
- Verification after correction: rerun X7 and the manual procedure with the new-tab step.
- Migration impact: `state = session` adopters change cleanup only.
- Owner decision: confirm intent.

### F3: Device-durable migration recipe has no interruption path

- Track: policy. Criteria: R-H. Kind: omission or unsafe recipe. Severity: major. Status: suspected; reproduced in model X8. Confidence: medium, because it depends on whether migrations are idempotent or transactional.
- Evidence: §2.4: "Migrations … run at launch. They are forward-only. The data directory is backed up before migration; failure restores the backup and reports." The class guarantees persistence "for the life of the installation". The verification covers "update, OS restart, and an OS backup-and-restore cycle". The SQL stub says one transaction "where Postgres allows it"; `Blobs` live outside the database (§3.6).
- Failure case: an `sql+json+blob` migration rewrites blobs, and power is lost midway. On relaunch the recipe "backs up before migration" again, overwriting the good backup with half-migrated state, then re-runs the migration. X8 shows double-migrated blobs and no recoverable original. A kill during restore can likewise leave an empty directory that is then backed up over the original.
- Consequence: silent corruption or loss of durable user data, with "failure restores" never running.
- Strongest contrary reading: §3.8 "Write operations are idempotent", plus transactional migrations, make re-runs safe; crash safety is app engineering.
- Does it resolve the case? Partly. Idempotency covers re-running but not overwriting the backup. Blob and file rewrites are not transactional. Process death is a foreseeable failure of the guarantee the profile itself defines, so it belongs in shared policy.
- Smallest correction: add to §2.4: (1) a durable in-progress marker written after the backup completes; (2) at launch, a marker means restore first; (3) never overwrite the last good backup until a migration completes; (4) restore by atomic rename; (5) kill-during-migrate and kill-during-restore added to verification.
- Clarification or policy change: a policy change (a new obligation within the stated guarantee).
- Alternative: require idempotent, resumable migrations (harder to verify).
- Verification after correction: X8 guarded variant plus a documented kill test.
- Migration impact: device-durable adopters only.
- Owner decision: accept the added obligation.

### F4: Hub-defined standing variants are forced into app-level expiring exceptions

- Track: policy. Criteria: R-I, R-B, R-C. Kind: contradiction / unjustified burden. Severity: major. Status: confirmed. Confidence: high.
- Evidence:
  - §2.4: "This replaces the hosted rollback-block rule; the exception is recorded per §11 with owner and expiry"; the SQL stub repeats this.
  - Baseline §11: "after which CI fails until the exception is renewed or removed".
  - Baseline 18.3: "Standing policy bindings review; they don't expire".
  - `templates/EXCEPTIONS.md`: standing mandates "are not expiring policy violations".
  - Baseline 9.2: "Exceeding either ceiling requires a §3.7 exception".
  - C-27: "an expiry" versus "review date".
  - §2.5: "rollback blocks per the baseline"; the baseline has no rollback rule (the hosted snapshot says "documented rollback path even if not automated").
- Failure case: (a) A `device-durable` app follows its own profile, but rollback blocks are bound to `hosted-durable` (§2.5) and never applied to it. It must still record a §11 exception, and at expiry CI fails. Its only exits are renewing indefinitely or adding rollback blocks the profile says are replaced. (b) A hub-mandated library over 5 kB takes the same route.
- Consequence: endless expiry churn for decisions applications cannot change, and "exceptions expire" stops being literally true, which is the failure 18.3 exists to prevent.
- Strongest contrary reading: ADR-0002 decision 3 deliberately chose an exception with an owner review date (2027-04-30) so the design is revisited.
- Does it resolve the case? No. Revisiting a hub design is a hub-level standing review. Recording it per application with expiry makes every adopter carry the hub's review obligation.
- Smallest correction: in §2.4 and the SQL stub, drop "exception … per §11"; record the review date in a hub standing-review list (18.3 style). Add precedence: §18.3 mandated bindings are outside the C-24 per-library ceiling but inside C-21. Make C-27 say "expiry" consistently. Replace "per the baseline" with a definition of a rollback block.
- Clarification or policy change: a policy change (amends ADR-0002 decision 3).
- Alternative: app exceptions without CI expiry (blurs exception semantics).
- Verification after correction: a tabletop check that a device-durable adopter with no register entry and a mandated 8 kB library both have a defined compliant state.
- Migration impact: none unless already recorded.
- Owner decision: required.

### F5: C-25 and C-27 claim "validator" checks that no defined validator performs

- Track: policy. Criteria: R-F, R-L. Kind: enforcement gap / verification mismatch. Severity: major. Status: confirmed (X1, X2 executed). Confidence: high.
- Evidence:
  - C-25: "tool-checked by the validator against the adoption record".
  - C-27: "Check: validator".
  - TypeScript binding: "C-25 | validator | Adoption record `mandatedBindings`"; "C-27 | validator | `EXCEPTIONS.md`".
  - In every other use, "the validator" is the hub tool (profiles §5 "`tools/validate.mjs`"; ADR-0003 "The validator checks that the binding file declares the class").
  - `validate.mjs` never reads `mandatedBindings` or any exceptions file, and the template lacks `mandatedBindings`.
- Failure case: X1 and X2 pass with absent or garbage bindings and a 2020-expired exception.
- Consequence: two mandatory rules are labelled tool-checked with no mechanism. Adopters and reviewers can treat a green validator as C-25/C-27 evidence.
- Strongest contrary reading: "validator" means an application-side validator, and the hub validator never promises application behaviour. Adoption README: it "cannot prove the application actually runs its claimed checks".
- Does it resolve the case? Not as written. No application validator for these rules is defined, and the hub cannot even check structure because the record has no field and the exceptions location is inconsistent (`EXCEPTIONS.md`, `.architecture-exceptions.json`, file headers).
- Smallest correction: relabel C-25 as "application CI resolves bindings against `.architecture-bindings.json` (baseline 18.2)". Relabel C-27 as "application CI fails on expired entries in one machine-checkable register", and pick one register. Optionally have the hub validator check that `exceptionsDocument` and `mandatedBindings` are declared. Add the field to the template.
- Clarification or policy change: relabelling is a clarification; the register format is an owner choice.
- Alternative: extend the hub validator to structural presence only.
- Verification after correction: repeat X1 and X2, which should then fail (structure) or be documented as application-side.
- Migration impact: template field and binding rows.
- Owner decision: choose the register.

### F6: Partial incorporation of the baseline leaves obligations indeterminate

- Track: policy. Criteria: R-C, R-G, R-J. Kind: ambiguity. Severity: major. Status: confirmed (textual). Confidence: medium–high.
- Evidence: `coding-core.md`: "from 1.0.0.0 this document governs and the baseline is the pinned predecessor". Yet it relies on baseline sections by number: C-11 "§3.1, with its counting convention", C-22 "(baseline §8)", C-27 "(baseline §11)". `coding.md` says the baseline "remains the governing text for applications that have not yet adopted 1.0.0.0". There is no list of incorporated sections.
- Failure case: a 1.0.1.1 adopter asks three questions. (1) Is baseline 8.3 binding: "Every user-visible flow has an end-to-end test, run against the built artifact"? (2) Does §11 "CI fails" apply, or only C-27's "review date"? (3) Does 7.1 apply: "If a rule is not enforceable, it does not belong in this document", which the review-checked core rules contradict? Two reviewers can answer yes or no to each, citing text.
- Consequence: behavioural test obligations (R-G), expiry gating and upgrade deltas (R-J) vary between implementers.
- Strongest contrary reading: a reference such as "(baseline §8)" incorporates the whole cited section; uncited sections are superseded.
- Does it resolve the case? Plausibly for 8.3, not for 7.1 (uncited, yet C-19 restates parts of §7) or for §11 against C-27's wording.
- Smallest correction: an incorporation table in `coding-core.md` marking each baseline section incorporated, superseded by C-n, or historical.
- Clarification or policy change: a clarification.
- Alternative: re-state needed baseline rules as C-n and void the rest.
- Verification after correction: two independent reviewers classify 7.1, 7.2, 8.2, 8.3, 10.1 and 11 identically.
- Migration impact: none if it matches intent.
- Owner decision: confirm each row.

### F7: The class-boundary trigger cannot tell data preparation from domain calculation

- Track: policy. Criteria: R-C, R-D. Kind: ambiguity. Severity: major. Status: confirmed (textual). Confidence: medium.
- Evidence:
  - ADR-0003 defines tooling's purpose as "Build, packaging, release, data preparation".
  - `coding-core.md` makes group D (C-14–C-17, C-45–C-49) mandatory for tooling, and says "Domain calculation found outside `application` is a violation remedied by porting, not by exception".
  - Baseline §1.6 defines computation to include "classification or lookup against domain tables; and structural transforms on domain objects".
  - ADR-0003 known gap: the analysis-to-application handoff is "to be made explicit".
- Failure case: a Python tooling script derives conversion factors and normalized records from a source dataset into validated JSON. Reviewer A calls it legitimate data preparation feeding C-14. Reviewer B calls it domain calculation that must be ported to an application binding, with no exception available. Conversely, an author can call runtime-relevant logic "data preparation".
- Consequence: the trigger is either over-applied (legitimate tooling must be rewritten) or bypassed (scenario S4).
- Strongest contrary reading: "domain calculation" means C-5 calculation the shipped app performs at run time; build-time derivation is data.
- Does it resolve the case? It is reasonable, but nothing says so, and C-5 duplication (the same formula in tooling and app) is unaddressed.
- Smallest correction: tooling may produce DATA consumed under C-14 with recorded provenance and a regeneration check. The trigger applies to computation the shipped application depends on at run time, or that duplicates an application formula.
- Clarification or policy change: a clarification.
- Alternative: a list of permitted tooling outputs.
- Verification after correction: classify three synthetic scripts (data derivation, a duplicated formula, runtime logic) with two reviewers.
- Migration impact: none.
- Owner decision: confirm the boundary.

## Other register entries (not decision-driving)

- O-1 (proportionality, owner decision): §2.5 makes a pooler "in front of Postgres", "ephemeral state … in a KV store" and "Bot protection on public endpoints" unconditional. The source page conditioned them: "as soon as the app has any real traffic", "Skip until actually needed", "for public forms".
- O-2: ADR-0003 makes analysis C-3 mandatory; the core table says group A is "not applicable" for analysis (the core governs).
- O-3: §3.8 database-enforced integrity "apply to all applications now", even where §3.1 forbids a database engine.
- O-4: TypeScript C-23 relies on C-3 rules scoped to PURE/DATA, so tests are unchecked. The C-10 "test-name grep" conflicts with C-19's AST-only rule.
- O-5: Hub CI uses `ubuntu-latest` against C-19; whether the hub itself is subject to C-19 is unstated. Status drift as under R-A. C-1's role list omits PURE-CORE. Whether `single-file` + `session` supports `file://` is unstated (external behaviour unverified).

## Verdict

Policy track: **Revise before pilot** for any pilot that includes `state = session` (F2, a confirmed critical) or `device-durable` (F3). Not ready for an owner release decision: seven criteria are rated 1, and F1, F4, F5 and F6 are major. F2 and F6 are clarifications; F1, F3 and F4 are policy changes needing owner decisions. A bounded pilot limited to `state = none` or `hosted-durable` could be reconsidered once F1 and F5 are clarified, because S1–S3 are otherwise coherent. The architecture core, hosted-profile responsibilities, class model, authority precedence and the hub validator's honest declared scope are genuine strengths. This verdict concerns the standards text only. It says nothing about any application, and nothing about lifecycle readiness.

## Strongest case against this verdict

Most findings could be read as edge cases that a careful implementer would resolve sensibly:

- F2: honour locks.
- F3: write idempotent, transactional migrations.
- F1: allowlist only deterministic symbols.
- F5: "validator" means an app check.
- F4: a deliberate owner choice to force revisiting.

On that reading, the standards are workable (2) almost everywhere and ready for a bounded pilot now. I reject that reading for F2 and F4 because the text is explicit ("all other sessions", "per §11 with owner and expiry"), and the rubric asks whether a faithful implementer reaches the guarantee, not a charitable one. F3's severity and F7's materiality remain open to rebuttal.
