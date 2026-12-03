# Engineering Standards Council Review

November 7, 2026. Status: completed standards-only review; recommendations are proposals, not adopted policy.

The council found targeted specification gaps and verification-recipe errors, not a demonstrated need to replace the architecture. The principal issues are the single-file CSP recipe and session-cleanup concurrency semantics; rebuttal also reduced or rejected several initially stronger claims. **No confirmed critical defect remains after adjudication.**

This report uses standards text, synthetic cases, and isolated mechanism tests only. Application implementation findings are excluded, and application audits remain deferred until the agreed standards revisions and rechecks are complete.

## Decision

**Revise and recheck the standards before moving to application audits.** Resolve the CSP and session-cleanup interpretations first, correct the smaller binding/mechanism defects, and record the owner choices identified below. This is a standards-readiness judgment, not a judgment about any existing application.

Retain the functional-core/effects-boundary approach, single-sourcing, explicit profiles, deliberate version adoption, and separation of review from authorization. The reviewed rules already express those obligations; the findings concern particular prescriptions, boundaries, and verification claims rather than evidence that those overall goals are invalid ([coding core](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/coding-core.md), [delivery profiles](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md)).

## Scope and method

| Item | Review contract |
|---|---|
| Standards baseline | `standards-1.0.1.1`, commit `9f00458c2f11e8e057dc987b926b4cf1ec4db43e` |
| Review protocol | Proposed model council rubric from PR #15 at `1225fc18d68c4d98e230707f12a6dad2b94e87b0`, with a standards-only scope overlay |
| Independent reviewers | Claude Fable 5.1, Claude Opus 5.5, Claude Sonnet 5.5; high effort and the same review instructions |
| Synthesis | GPT 6.1 Sol; evidence adjudication rather than majority voting |
| Included | Core rules, profiles, bindings, artifact contract, generic templates, review procedures, governance, ADRs, delegated predecessor policy text, and standards-owned validation mechanisms |
| Excluded | Application repositories, actual adopter compliance, application fixes, draft lifecycle readiness, and future plugin implementation |
| Procedure | Independent first passes, frozen reports, anonymized cross-examination of fourteen grouped claims, separate frozen rebuttals, and independent checks of decisive mechanisms |
| Output status | Read-only findings and proposed amendments; no standards or application changes authorized or made |

All twelve rubric criteria and nine synthetic scenarios were covered. Imported snapshots were read as policy definitions where referenced, not as evidence about the applications named in their paths.

This is a within-Claude council, not three independent model families. Agreement was not treated as confirmation, and reproducible counterevidence could overturn a claim made by every reviewer.

## Primary specification gaps

### STD-01: The prescribed CSP needs an explicit compatibility contract

- **Classification:** Policy; R-C, R-D, R-F. Confirmed reference-recipe incompatibility, with an unresolved exact-versus-minimum interpretation. Priority is high; severity is major if the string is mandatory byte-for-byte, and minor if permitted refinements were already intended.
- **Evidence:** Profiles §3.1 supplies `default-src 'self' 'unsafe-inline'; connect-src 'none'; frame-src 'none'; object-src 'none'`, while the artifact contract permits inlined resources and profiles §3.6 defaults single-file Jobs to a Web Worker ([profiles](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md#L75-L78), [artifact contract](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/artifact-contract.md#L5-L20), [Jobs default](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md#L104-L115)).
- **Synthetic failure case:** An isolated `file://` page using the supplied policy cannot load its `data:` image or run its inlined `blob:` worker. A matched control changes only the CSP by adding `img-src data:; worker-src blob:`; the image then loads and the worker runs, while `fetch(data:)` remains blocked.
- **Execution and confidence:** Sonnet reproduced the behavior in Chrome for Testing 147.0.7727.15; the synthesizer independently reproduced it in Chrome 156.0.8078.48. Confidence is high for these tested cases, not for all browsers or resource types. The fixtures isolate CSP behavior and are not complete polyglot artifacts.
- **Strongest contrary reading:** The CSP string is a minimum posture, so additional feature-specific directives are already allowed. That is a coherent interpretation, but it is not explicit; `default-src` is a fallback, and explicit resource directives replace that fallback for their resource class ([MDN default-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/default-src)).
- **Smallest sufficient correction:** State whether the policy is exact or extensible. Recommended: specify mandatory prohibitions and an explicit list of permitted inlined-resource refinements, preserving `connect-src 'none'`, rather than requiring string equality.
- **Alternative and tradeoff:** Forbid those resources and Jobs in the profile, or require different rendering/job mechanisms. That narrows capabilities already contemplated by the standards and is not recommended without an explicit owner decision.
- **Acceptance tests:** The declared policy must allow the approved inlined image and worker fixtures, reject forbidden connection attempts, and retain the intended frame/object restrictions. Add fonts and another browser engine before claiming broader coverage.
- **Owner decision and change type:** Choose exact string versus required posture with permitted refinements. The edit is a clarification if extensibility was intended; otherwise it changes policy. No application migration is assessed here.

Candidate clarification, not an approved configuration:

> The single-file CSP is defined by required prohibitions and approved resource-specific allowances, not byte-for-byte string equality. Inlined resource and Jobs mechanisms may use only the explicitly approved schemes; connection, framing, and object restrictions remain mandatory.

The final directive list must follow the chosen capabilities and pass the synthetic tests. The matched control is evidence of the conflict, not a complete security-policy recommendation.

### STD-02: Session cleanup is not reconciled with locking and end conditions

- **Classification:** Policy; R-C, R-H. Major concurrency/lifecycle ambiguity; medium-to-high confidence in the ambiguity. **Not a proven fully conformant data-loss path.**
- **Evidence:** Profiles §2.2 says a launch without an identifier “creates one and deletes all other sessions' data,” separately requires one writer per session under an exclusive lock, and defines when a session ends. Its verification list includes duplicate tab but not a fresh independent session while another remains active ([session policy](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md#L28-L38)).
- **Synthetic counterexample and correction:** A literal cleanup model deletes session A when B starts. However, that model does not acquire A’s lock before deleting A’s data. If deletion counts as a write, it violates the separate locking obligation and therefore does not establish a conformant loss path.
- **What survives rebuttal:** The text does not say whether cleanup acquires each target session’s lock, skips active sessions, waits for them, or uses ended/expired status. Acquiring a lock also does not by itself prove that a session has ended. The cleanup instruction and lifetime guarantee need an explicit common decision rule.
- **Strongest contrary reading:** A careful implementer naturally treats all deletion as a write and interprets “other sessions” as abandoned sessions. That yields a safe implementation, but it supplies conditions absent from the cleanup sentence and leaves wait/progress behavior unresolved.
- **Smallest sufficient correction:** Require cleanup to respect target-session ownership and delete only sessions that have ended or expired under the declared lifecycle. Explicitly distinguish “no current lock holder” from “session has ended.”
- **Alternative and tradeoff:** Declare one active session per application origin and define a safe, bounded response to a second launch. This is a different user-visible policy and needs owner approval.
- **Acceptance tests:** Fresh independent session while another is active; duplicate identifier with a live writer; expired versus merely unlocked session; relaunch with an existing session; cleanup that cannot obtain a lock. Each case needs an unambiguous expected outcome.
- **Owner decision and change type:** Choose concurrent independent sessions or an explicit single-active-session policy. Clarify interruption identity guarantees separately; no real iOS process-death behavior was established in this review.

Candidate clarification:

> Starting a new session must not delete another session that has not ended under the declared lifecycle. Cleanup is a write to the target session and must respect its lock; absence of a lock alone does not establish expiry. The standard must define whether a blocked cleanup is skipped or delays startup.

## Binding, scope, and governance clarifications

These are standards-text issues, not evidence that any adopter failed to implement a requirement. Minor means a bounded correction or clarification exists; it does not mean the text should remain ambiguous.

### STD-03: Separate deterministic symbols from ambient clock/identifier operations

- **Classification:** Minor specification clarification; R-C, R-D, R-E. Opus rated the combined classification/import issue major; Fable and Sonnet narrowed it to a bounded clarification.
- **Evidence and synthetic case:** Profiles §3.6 labels clock/identifiers PLATFORM-PURE, TS C-16 places `Date` there, and TS C-2 says PURE/DATA import only PURE/DATA. The predecessor policy instead permits allowlisted PLATFORM-PURE symbols and puts ambient generation behind the controller boundary ([profiles](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md#L104-L117), [TypeScript matrix](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/bindings/typescript.md#L22-L40), [baseline §1.8](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/references/source-snapshots/history-and-prehistory/CODING-STANDARDS.md#L137-L145)).
- **Adjudication:** A model that labels `now()` deterministic is already violating the symbol-level purity rule. The surviving problem is inconsistent role/import wording, not proof that ambient reads are permitted by all rules.
- **Correction and test:** Explicitly distinguish reading time/drawing entropy from deterministic formatting/parsing/construction using supplied values. Align C-2 with the intended allowlisted import edge. A pure formatter fixture must pass; importing an ambient clock/entropy adapter into PURE must fail.
- **Owner decision:** Confirm the symbol split and whether the profile/ADR wording was shorthand or a deliberate different rule. Do not classify an entire library as pure.

### STD-04: The tooling/analysis boundary needs an applicability rule

- **Classification:** Minor applicability ambiguity with a material owner-intent decision; R-C, R-D. Confidence is medium. Opus rated it major; the other reviewers treated the remaining intent gap as minor.
- **Evidence:** The class trigger prohibits domain calculation outside `application`, without an exception route, while tooling includes data preparation and analysis includes statistical computation. The baseline does define computation, so the original “undefined” accusation is withdrawn ([class trigger and purposes](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/docs/adr/0003-language-independent-core.md#L15-L33), [baseline computation definition](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/references/source-snapshots/history-and-prehistory/CODING-STANDARDS.md#L99-L123)).
- **Distinguishing cases:** Derive a reference table at build time and never recompute it at runtime; duplicate the same business formula in a generator and runtime; perform never-shipped analysis for a report. The second case clearly conflicts with single-sourcing, while the intended treatment of the first and third needs to be stated.
- **Correction and test:** Define applicability to shipped behavior and generated DATA, with provenance and regeneration requirements where chosen. Have independent readers classify those cases and locale pruning identically.
- **Owner decision:** Permit build-time derivation and non-shipped analysis under explicit conditions, or intentionally require an application binding. That choice must not be disguised as a mere wording repair.

### STD-05: The named `Math.random` lint mechanism is incorrect

- **Classification:** Confirmed minor verification-recipe error; R-F. Confidence is high.
- **Evidence:** TS C-3 lists `Math.random` under `no-restricted-globals`, but that rule restricts global variable names rather than ordinary object member access ([binding](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/bindings/typescript.md#L22-L24), [ESLint rule documentation](https://eslint.org/docs/latest/rules/no-restricted-globals)).
- **Executed case:** With ESLint 10.14.0 on Node 24.22.2, `Date` restriction catches `new Date()`; dotted `Math.random` restriction misses `Math.random()`; a property-aware restriction catches it. The earlier standalone ESLint 9.39.5 run produced the same result.
- **Counterreading and correction:** C-3 also has review, so this does not prove the whole purity obligation fails. Nevertheless, the recipe names the wrong mechanism for this explicit case. Correct it to a property-aware rule or equivalent AST check and retain a forbidden-property fixture with a passing deterministic control.
- **Owner decision:** No change to the purity goal is needed. The correction should state the tested scope without claiming complete semantic purity from a single lint rule.

### STD-06: Name the verification actor and canonical artifacts

- **Classification:** Minor check-contract and template ambiguity; R-F, R-L.
- **Evidence:** C-25/C-27 say “validator,” TS C-25 points at an adoption-record `mandatedBindings` field absent from the template, and the exception path is named as both `EXCEPTIONS.md` and a machine-checkable JSON register. The incorporated baseline already assigns binding integrity and expiry checks to application CI ([core](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/coding-core.md#L113-L122), [TypeScript matrix](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/bindings/typescript.md#L45-L50), [baseline §§11 and 18](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/references/source-snapshots/history-and-prehistory/CODING-STANDARDS.md)).
- **Adjudication:** The hub is not failing an obligation to certify application behavior; it never promises that. Fake pins and missing application files passing a structural hub validator are not proof of a standards failure.
- **Correction and test:** Name “application CI checker” where intended, point to the existing binding manifest, and define the authoritative exception register through the declared path. Remove or deliberately define the nonexistent field rather than introducing duplicate declarations by accident. A synthetic template must supply every field the check contract names.
- **Owner decision:** Choose one machine-readable source of exception truth; a human-readable view may be optional. Do not silently enlarge the hub validator’s responsibility.

### STD-07: Make binding promotion a release decision

- **Classification:** Minor version/governance ambiguity; R-J, R-L.
- **Evidence:** Stub bindings say non-normative or proposed on first adoption, ADR-0003 says normative on first adoption, and the release process makes tagged approval the policy authority ([SQL stub](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/bindings/sql.md), [ADR-0003](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/docs/adr/0003-language-independent-core.md#L29-L33), [authority decision](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/docs/adr/0004-authority-transfer.md#L15-L25)).
- **Counterreading:** First adoption is intended to drive completion, with class minimums already in force. That is workable, but the approval/status transition must not depend on an external event silently changing how an immutable tag is interpreted.
- **Correction and test:** Promotion requires a tagged release containing a completed rule-to-mechanism matrix. If a provisional pilot is permitted, define that explicitly and state what governs it; do not equate declaration of a language with promotion of the shared binding.
- **Owner decision:** Whether a pilot path is wanted. This review makes no claim about any actual adopter.

## Verification minimums and smaller text repairs

The following are bounded assurance/design choices or minor corrections. They should not be promoted into claims that the standards permit unsafe behavior.

| ID | Surviving issue | Proposed correction and conformance test |
|---|---|---|
| STD-08 | Hosted RLS has a substantive own-row requirement, but no explicit shared minimum isolation test in the profile verification list. A permissive policy is not thereby compliant ([profiles](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md#L53-L68), [referenced hosted-policy meaning](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/references/source-snapshots/programming-wiki/coding-standards-hosted-postgres.md#L49-L53)). | Owner chooses test versus declared review mode. Recommended shared minimum: cross-user reads and writes denied under the request role, tested independently of the app-layer filter. This adds an explicit assurance obligation; no real database was tested here. |
| STD-09 | The artifact contract’s numbered assertion list is incomplete relative to its wider requirements. CSP is already required in §2 and assigned to the verifier by §6; it is not absent from the standard ([artifact contract](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/artifact-contract.md#L13-L47)). | Say whether the list is exhaustive and cross-reference storage/network restrictions. Distinguish static-reference checks, runtime CSP controls, and review; do not imply CSP enforces storage prohibition or all navigation. Test isolated missing-CSP, forbidden-storage and connection fixtures against the chosen contract. |
| STD-10 | C-19 overstates what naming an OS image version guarantees; GitHub documents weekly hosted-image updates ([C-19](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/coding-core.md#L89-L92), [GitHub runner images](https://github.com/actions/runner-images), [hosted runner documentation](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners)). | Narrow the rationale to avoiding automatic major-OS migration. Exact environment reproducibility is a separate owner choice, not an implied result of `ubuntu-24.04`. This finding is documentary; no live CI drift experiment was run. |
| STD-11 | Baseline incorporation and state taxonomy need an explicit mapping. C-7’s classes differ from the cited predecessor table; C-27 mixes expiry and review-date terms ([core](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/coding-core.md), [baseline §2 and §11](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/references/source-snapshots/history-and-prehistory/CODING-STANDARDS.md)). | Name the incorporated snapshot/sections and conflict precedence; map retained state categories and distinguish expiry from standing review. Independent readers should reach the same home/obligation for a timer handle, derived selector, session data and pending domain intent. Do not rewrite immutable snapshots. |
| STD-12 | “Rollback blocks per the baseline” points at text that does not define such blocks. The forward-only device variant is deliberately provisional, so its dated exception is not automatically a contradiction ([migration clauses](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md#L43-L68), [SQL stub](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/bindings/sql.md#L11-L25)). | Define the intended rollback evidence and correct the attribution. Owner decides whether the migration variant stays a dated provisional decision or becomes a standing profile rule. Do not prescribe a particular journaling algorithm merely because a naive model failed. |

A standards-owned tooling note also survived: `validateLocalization` skips mode validation for an empty scope, so `{scope: [], mode: "static"}` is accepted although static mode is reserved. That was reproduced by isolating the exact function with synthetic inputs; moving the check or explicitly defining mode as inapplicable would settle it ([validator](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/tools/validate.mjs#L89-L104), [reserved mode](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md#L17-L19)).

## Owner choices, not proven contradictions

- **Defaults versus dependency budgets:** A default library and a waiver of a separate size ceiling are different obligations, and an exception path exists. Decide whether profile defaults stay subject to measured expiring waivers or receive an explicit profile budget/precedence rule; do not infer automatic exemption merely from the word “mandated” ([C-24/C-25](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/coding-core.md#L108-L114), [baseline budget exception](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/references/source-snapshots/history-and-prehistory/CODING-STANDARDS.md#L465-L475)).
- **Interrupted migration assurance:** “Failure restores the backup” and idempotent-write obligations already constrain correct implementations. A model that omits both does not prove a policy defect; adding kill-during-migrate/restore acceptance cases and protecting the last known-good recovery point is a useful owner decision ([device-durable and idempotence clauses](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md)).
- **Profile composition:** Declared values do not obviously grant permission to violate stricter rules bound to other dimensions. Add a capability/precedence sentence if useful, but do not invent a complete incompatibility matrix from the shorthand profiles or call the limited hub checker a compliance engine ([dimensions and declaration scope](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/profiles.md)).
- **Strictness and proportionality:** No standalone defect was demonstrated merely from the 20-line function limit, library preference, or an available exception. Changes to those choices need a goal-and-tradeoff decision, not a claim that strictness itself is a contradiction ([granularity and dependency rules](https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/standards/coding-core.md)).

## Claims that did not survive in their original form

| Claim | Final disposition |
|---|---|
| Session model proves confirmed critical loss in a fully conformant implementation | Withdrawn by all reviewers. The model omitted the target-session lock; retain STD-02’s lifecycle/concurrency ambiguity. |
| The migration model proves the specified migration policy loses data | Not established. The failing model did not honor every idempotence/recovery obligation; retain an acceptance-test decision. |
| The standards permit ambient `now()` inside a correctly allowlisted deterministic symbol | Rejected. The symbol-level purity rule already forbids that; retain the inconsistent role/import wording. |
| No definition of computation exists | Retracted. The baseline defines it; applicability to tooling/analysis is the surviving question. |
| C-36 has no declaration check | Retracted. The localization validator checks domains/locales for language scope; the empty-scope mode guard is a different, narrower issue. |
| Passing fake pins or absent application files proves failure of the hub’s promised compliance checking | Rejected as a scope error. The hub does not promise application-behavior certification. |
| A permissive RLS policy fully satisfies the standards | Rejected. The own-row security intent already exists; the shared verification minimum is the issue. |
| All “odd” cross-dimension tuples are invalid | Rejected. Optional refresh can be unused, bundled read-only data is allowed, and public data need not imply end-user identity. |
| Every mandated default conflicting with a budget makes the policy impossible | Rejected. A measured exception path exists; recurring waiver versus standing policy remains an owner choice. |
| CSP is missing from the artifact requirements | Rejected. It is required and mapped to verification; the numbered checklist needs alignment. |

The narrower conclusions matter. The council did not count repeated allegations as independent proof, and it did not convert absent implementation detail into a standards defect by default.

## Criterion matrix

Ratings are ordinal: 1 means material revision/clarification; 2 means workable within the reviewed scope. The reviewer columns preserve the initial independent ratings, not a post-rebuttal vote; the final column is evidence-adjudicated. There is no total or average.

| Criterion | Fable first pass | Opus first pass | Sonnet first pass | Adjudicated | Main reason |
|---|---:|---:|---:|---:|---|
| R-A Authority/status | 2 | 2 | 2 | 2 | Tag authority resolves the transition; stale live orientation remains a bounded cleanup. |
| R-B Proportionality | 1 | 1 | 2 | 2 | Exceptions and deliberate strictness are not inherently defective; budget/lifecycle choices need owner intent. |
| R-C Precision | 1 | 1 | 1 | 1 | Session, CSP exactness and class-boundary interpretations need resolution. |
| R-D Consistency/scope | 1 | 1 | 1 | 1 | Align the CSP and role/import prescriptions. |
| R-E Architecture integrity | 1 | 1 | 2 | 2 | The core invariants survive; “clock laundering is conformant” did not. |
| R-F Verification honesty | 1 | 1 | 1 | 1 | Correct the property rule, actor/path references, checklist and runner guarantee. |
| R-G General behavior traceability | 2 / lifecycle NA | 2 | 2 | 2 / lifecycle NA | Rule/feature test identifiers exist; future business-lifecycle design was excluded. |
| R-H Data/security/failure | 1 | 1 | 1 | 1 | Reconcile cleanup with lifecycle and define the selected shared failure tests. |
| R-I Exceptions | 1 | 1 | 1 | 2 | The mechanism is coherent once distinct obligations and provisional decisions are not conflated. |
| R-J Change/adoption | 2 | 2 | 2 | 1 | Clarify stub promotion so interpretation does not switch outside a release. |
| R-K Agent/maintainer usability | 2 | 2 | 2 | 2 | The navigation path is usable; the identified interpretations must be recorded. |
| R-L Templates/maintenance | 2 | 2 | 2 | 2 | Existing templates are workable after bounded field/path and status corrections. |

Opus retained major severity for the combined role/import and tooling-boundary ambiguities; Fable and Sonnet generally treated those as minor clarifications or owner-intent questions. All withdrew confirmed critical status after rebuttal. The report keeps that disagreement visible rather than averaging it away.

## Revision and recheck sequence

- **Policy checkpoint:** Record the accepted findings and owner interpretations before editing normative text. Separate corrections of existing intent from new requirements, and preserve historical snapshots/ADRs as evidence rather than silently rewriting them.
- **Primary rules:** Resolve STD-01 and STD-02, then run the matched CSP fixtures and a session state-machine fixture that applies every locking and lifetime obligation.
- **Binding and scope corrections:** Align deterministic/ambient operations and import edges; fix the `Math.random` mechanism; settle tooling/analysis applicability and binding promotion. Re-run allowed/forbidden synthetic cases rather than inspecting an application.
- **Verification contract:** Name the checking actors and artifacts, decide RLS/interruption minimums, align the artifact checklist, and narrow the runner-pinning guarantee. Check the generic templates against those contracts.
- **Standards re-review:** Reassess the exact revised commit against the accepted issue register, negative controls and owner decisions. Closure requires evidence that the original ambiguity or counterexample is resolved without introducing another conflict.
- **Application stage:** Begin individual application audits only after the agreed standards gaps are addressed. No application inspection or remediation is part of this revision sequence’s current phase.

Do not roll all of this into a new enforcement plugin first. The specification and its synthetic conformance expectations should be settled before downstream enforcement is encoded.

## Evidence and limits

The evidence package preserves the scope contract, original rubric, frozen first passes and rebuttals, source/receipt hashes, CSP fixture pair, isolated validator/session countermodels, standalone lint receipts, and the hub validator’s own test output. The standards-owned suite passed under Node 22.23.4; that is a control for the tool, not a test of every policy obligation.

No application checker, application runtime, production database, real backup, native package, or real iOS process-death path supports a finding in this report. Browser execution covered two Chrome versions on `file://`; fonts, Safari and Firefox remain untested. Runner drift was checked against provider documentation, not by waiting for a live CI image change.

The appropriate result is therefore a focused standards revision and another standards-only check, not either blanket certification or an application remediation campaign.
