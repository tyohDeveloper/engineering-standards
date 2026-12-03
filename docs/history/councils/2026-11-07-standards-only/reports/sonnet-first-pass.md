# Standards-only council review: Sonnet first pass

Reviewer: Claude Sonnet 5.5, high effort, independent first pass, 2026-11-07. Scope: the frozen `policy/` tree (`standards-1.0.1.1`, `9f00458c2f11e8e057dc987b926b4cf1ec4db43e`) under `REVIEW-CONTRACT.md` and `rubric.md`. This is standards design testing, not application compliance testing. Immutable base for all paths below: `https://github.com/tyohDeveloper/engineering-standards/blob/9f00458c2f11e8e057dc987b926b4cf1ec4db43e/<path>`.

## Scope, limits, method

- Read in full: README, AGENTS, PROJECT-CONTEXT, `standards/*`, governance, reviews, templates, `adoption/README.md`, ADR-0002/3/4, releases, CHANGELOG, the validator and tests, and the snapshots behind the findings (standalone-html5, platform-model-remote, baseline §§3, 9, 11, 18). The other snapshots were skimmed only.
- I did not read `policy/adoption/*.json`, application repositories, older reports, or prior experiments. My scratch copy of the tree necessarily contained the two adoption files, so the validator counted them; I did not open them. No finding relies on them.
- All executed work ran in `/tmp/sonnet-scratch` (a disposable copy of the tree plus fixtures). No source edits and no external writes. I used the default Node 20 (the package declares `>=22`); the validator and its 14 tests passed there. I did not use the pinned Node 22.23.4. Chromium 147 (Chrome for Testing, local, headless) ran two synthetic pages.
- Each exercise below is labelled executed or tabletop. External platform claims cite MDN, and any claim I did not test is marked unverified.

## Criterion ratings

| ID | Rating | Conf. | Evidence and limits |
|---|---|---|---|
| R-A Authority | 2 | med | ADR-0004 d1 ("A tagged release commit is the authoritative statement") plus `coding-core.md` "this document governs" resolve authority. Residual conflicts: root `README.md` says the hub "does not yet supersede that wiki"; `standards/README.md` says snapshots "control if wording differs"; `architecture.md` says "The full baseline remains the controlling source". No intra-hub precedence clause exists, and ADR-0004's status still reads "Proposed". Tabletop. |
| R-B Proportionality | 2 | med | Challenged the 20-line limit (exception path exists), the TS-6 mandated stack (deviation allowed with a reason), and the exception-register process. C-24's 5 kB ceiling conflicts with mandated defaults (F6). |
| R-C Precision | 1 | med | "Domain calculation" is undefined but triggers a no-exception violation (F3). Also: C-6 "One export per file" does not say PURE-only, though baseline 3.2 is "(PURE)". C-27 title says "expiry" but its body says "review date". C-8 "shared state" is undefined for shells. |
| R-D Consistency | 1 | med | F1 (CSP versus inlined assets and the Jobs default), F3 (class table versus the boundary trigger), F6 (C-24 versus mandated defaults). Minor: C-1's role list omits PURE-CORE, which the architecture summary and TS C-12 use. |
| R-E Architecture | 2 | med | Roles, ports, MODEL/REMOTE and the one-writer trigger are coherent. A tabletop trace (action, then STATE scoping, PURE, Store port, failure as `Result`, render) found no cross-layer bypass the rules fail to name. Single-sourcing is review-checked only, which the standard says honestly. |
| R-F Verification | 1 | high | F2, F4, F7. In addition, the TS C-10 check ("test-name grep") confirms a test name exists, not that the filter works. |
| R-G Traceability | 2 | low | General obligations are present (C-22 test-name identifiers, PURE unit tests, determinism). Acceptance traceability is app-owned. The lifecycle track is NA (draft, excluded). |
| R-H Data, security, failure | 1 | med | F4 (RLS has no verification mode), F5 (session cleanup). C-15, C-31 and the Secrets port are sound as stated. |
| R-I Exceptions | 1 | med | F6 covers the lifecycle mismatch (policy-defined variant plus a mandatory expiring exception). `templates/STANDARDS-ADOPTION.json` names `.architecture-exceptions.json`, while C-27 names `EXCEPTIONS.md`. |
| R-J Change and compatibility | 2 | med | Pinning is explicit and no auto-update occurs. Gap: `reviews/standards-compliance-review.md` applies C-19 runner pinning without saying "against the application's pinned release". Versioning defines no compatibility meaning for third-component enforceable additions (1.0.1.0 added one). |
| R-K Usability | 2 | low | Cold-start tabletop needed about 6 lookups; stale status text added a reconciliation step. |
| R-L Templates | 2 | med | Template and C-n drift as listed under R-I. The template has no `mandatedBindings` field, though TS C-25 reads one (F2). |

## Scenario log

1. **Small offline tool** (tabletop plus executed CSP page). Profile none/single-file/none/none/none, scope none. Governing clauses: profiles §2.1, §3.1; artifact contract; group K not applicable. The rule set is explicit and nothing hosted leaks in. Fonts, images or a worker would collide with the mandated CSP (F1). Linked: F1, F7.
2. **Durable hosted app** (tabletop). Governing clauses: profiles §2.5, §3.3; C-10. The application-layer scoping invariant and database RLS are distinct. RLS has no named verification, and the backup "tested restore" has no evidence form. Linked: F4.
3. **Native shell boundary** (tabletop). Governing clauses: profiles §3.1, §3.6; C-4, C-30; the platform-shell class. File and secret access through a typed port is clear. Putting computation in the shell is prohibited by the class trigger, but "domain calculation" is undefined at the margin. Linked: F3.
4. **Language-class escape** (tabletop plus the executed standards tests). The validator rejects a class the binding file does not declare (swift/application fails) and accepts `rust`/`platform-shell`. With no path scope in `bindings[]`, only review can detect mislabelled code. Linked: F3.
5. **Green CI with a violation** (blocked for application checkers). The hub ships no application checker or lint config, so there is nothing standards-owned to run against a forbidden import. I substituted validator violating-fixtures with controls (see Experiments). Linked: F2.
6. **Exception and stale pin** (tabletop). An inline suppression falls under C-27 and the carve-outs prompt. For an overdue exception, baseline §11 says CI fails after expiry, but C-27 names only "validator". A stale pin is not a violation (authority doc: "Applications pin an approved policy release"), though the review procedure is silent on version scoping. Linked: F2.
7. **Competing rules** (tabletop). The size versus mandated-binding conflict has no precedence clause (F6). I did not invent an exemption. The large pure function takes the §11 and C-27 exception route, which is adequate.
8. **Business change** (tabletop, narrow). C-22 assigns tests to behavior through public interfaces, `AGENTS.application.md` forbids silent data-meaning change, and C-49 requires sources. Requirement-to-test links are app-owned, not a defect.
9. **Interrupted change** (tabletop). Device-durable migration backs up and restores on failure, and Jobs are resumable. Hosted migration failure is only implied ("applied… before the application accepts traffic"). Session interruption is defective (F5).

## Decision-driving findings

**F1. Mandated CSP blocks the data: and blob: assets the same standards require.**
- Track/criteria: policy; R-D, R-C.
- Kind and severity: contradiction; major. Status: confirmed (executed). Confidence: high on Chromium and file://; other engines not tested.
- Evidence: `artifact-contract.md` §1: "Every asset (scripts, styles, fonts, images, data) is inlined… `url()` only with `data:`". §2: "A Content-Security-Policy meta tag is present as required by profiles §3.1". `profiles.md` §3.1 gives the CSP `default-src 'self' 'unsafe-inline'; connect-src 'none'; frame-src 'none'; object-src 'none'`. Profiles §3.6: Jobs default "Web Worker" for single-file. MDN confirms [img-src, font-src and worker-src fall back to default-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/default-src); MDN does not mention data: or blob: there.
- Failure case: a file:// page with the exact CSP loads a 1x1 data: GIF, spawns a blob: worker and fetches a data: URL. Result: image blocked (`img-src` violation), worker blocked (`worker-src` violation), fetch blocked. The control, with the CSP plus `img-src data:; worker-src blob:`, loaded the image and ran the worker. Fonts follow the same fallback; I did not execute a font test.
- Consequence: a single-file artifact with an inlined image, font or worker cannot satisfy both texts.
- Strongest contrary reading: the CSP is illustrative ("a strict CSP") and §1's asset list is permissive ("every asset… is inlined" applies only if assets exist). The standalone page says "strict CSP", not "exact". This does not resolve it: profiles §3.1 reproduces the string verbatim as the definition of the `single-file` + `none` + `none` combination. The artifact verifier does not check which CSP is present (F7).
- Smallest correction: state the CSP as a required minimum plus permitted additions (`img-src data:`, `font-src data:`, `worker-src blob:` where the asset or port is used). This changes policy text; it does not clarify existing intent, because the intent is inlined assets and a strict CSP, and these conflict.
- Verification: rerun the two pages. Add a verifier fixture that loads an inlined image and a worker under the declared CSP.
- Adoption impact: none for adopters that already added the exceptions. Owner decision: choose the permitted-additions list.

**F2. Rules whose "Check" is "validator" name a mechanism that does not exist.**
- Track/criteria: policy; R-F, R-L, R-J.
- Kind and severity: verification mismatch; major. Status: confirmed (executed). Confidence: high.
- Evidence: `coding-core.md` C-25: "Check: tool-checked by the validator against the adoption record". TS binding: "C-25 | validator | Adoption record `mandatedBindings`". C-27: "Check: validator" for `EXCEPTIONS.md`. C-36: "validator reads the declaration". `templates/STANDARDS-ADOPTION.json` has no `mandatedBindings` field. `tools/validate.mjs` contains no reference to `mandatedBindings`, `exceptions` or `EXCEPTIONS`. C-25 also says "the hub mandates a library", but no hub document names a time or numerics library (TS C-16 reads "per adoption record").
- Failure case (executed, scratch copy): synthetic adoption records all validated. (A) a schema-2 hosted record with a single check C-2 `command: true`; (B) the same with requirement `C-999`, an `exceptionsDocument` path that does not exist and no mandated bindings; (C) `single-file` + `browser-local`, which profiles §3.1 says "requires an exception", with a SQL store and no exception; (D) `state: none` with `store: sql+json+blob`; (E) a schema-1 record with `policyVersion: 9.9.9.9`, requirement `x`, `command: null` and `enforcement: automated`.
- Consequence: C-25, C-27 and C-36 are labelled machine-checked but nothing in the hub checks them. The adoption README honestly says the validator "checks record structure", so the defect is in the core and binding labels.
- Strongest contrary reading: "the validator" means whatever validator an application runs (baseline §11 says CI fails on expiry, and §18.2 puts the mandated-binding check in CI). That reading is plausible for C-27, but "against the adoption record" and `mandatedBindings` point at the hub schema, which lacks the field. For C-25 it is unresolved, because the hub names no library.
- Smallest correction: change the labels to "application CI checker reading `.architecture-bindings.json` / `.architecture-exceptions.json`" or "review-checked", and drop the hub-validator claim. Alternatively, add the `mandatedBindings` field and a check. The first option clarifies existing intent. The second changes policy.
- Verification: a rule-to-checker table in which every "validator" cell points at code or a template field that exists. Owner decision: whether the hub should validate these.

**F3. "Domain calculation" is undefined, and the no-exception trigger contradicts the class table and class purposes.**
- Track/criteria: policy; R-C, R-D, R-E.
- Kind and severity: ambiguity plus contradiction; major. Status: confirmed on the text. Confidence: medium.
- Evidence: `coding-core.md`: "Domain calculation found outside `application` is a violation remedied by porting, not by exception". ADR-0003 d0 describes `analysis` as "Exploratory or statistical computation whose output is data" and `tooling` as including "data preparation". The core class table marks group A "not applicable" for `analysis` yet C-23 is "mandatory (seeded…)" with its check "by C-3 mechanisms". The same table says platform-shell C-8 "mandatory" while "roles limited to PLATFORM-AMBIENT and entry". The `schema` row lists "C-25 (dialect subset)", but C-25 is mandated bindings. ADR-0003's own `analysis` list also makes C-3 mandatory, which the core table contradicts.
- Failure case: a Python tooling script computes a derived conversion-factor table from definitions and commits it as DATA (C-14 and C-46 expect both forms to exist). Reading A (the trigger covers only runtime user-input computation) permits it. Reading B (any formula, per C-5 "A rule or formula appears in one PURE module") forbids it with no exception route. Two implementers decide differently. The analysis-to-application handoff is listed as an unresolved ADR-0003 "Known gap".
- Consequence: legitimate tooling is misclassified, or a real escape is accepted. `bindings: [{language, class}]` also carries no path scope.
- Strongest contrary reading: C-5 plus "Domain calculation" mean what a reasonable reviewer understands, and the review step is explicit. That is a fair reading, but it does not resolve Reading A versus B or the group-level table conflicts.
- Smallest correction: define the term (what must be single-sourced for runtime behavior) and state whether build-time derivation of DATA is permitted, with its provenance. Resolve the table-versus-rule mismatches rule by rule for each class. The definition is a policy decision; the table fixes are clarifications.
- Verification: classify five borderline synthetic cases and compare. Owner decision: the build-time derivation rule.

**F4. Mandatory RLS and hosted guarantees have no stated verification.**
- Track/criteria: policy; R-F, R-H.
- Kind and severity: omission; major. Status: confirmed on text. Confidence: medium (RLS could be intended as review-only).
- Evidence: `profiles.md` §2 intro: "Each class states a guarantee and how it is verified". §2.2 and §2.4 have a "Verification" line; §2.3, §2.5 and §2.6 have none. §2.5: "Row-level security on every user-owned table is mandatory for this class". §5 lists application checks but no RLS check ("scoping invariant tests" are application-layer). `bindings/sql.md` is a "Draft stub… Not normative" with "Rule matrix: To be completed", and it is where RLS "policies… are written".
- Failure case: a table with `ENABLE ROW LEVEL SECURITY` and `USING (true)` satisfies "RLS on every user-owned table", and the application-layer test passes, yet cross-user reads remain possible if the application filter is bypassed.
- Consequence: nothing shows the database layer denies cross-user access; the intro's verification claim is false for hosted-durable.
- Strongest contrary reading: RLS is an operational design choice whose test is app-owned, and §3.8 says database integrity "enforced… in the database". That reading holds for the policy contents but not for the intro's explicit claim.
- Smallest correction: add one Verification line to §2.3 and §2.5, for example "a test connects as the request role with user A's identity and asserts user B's rows are unreadable and unwritable, and also asserts the table owner role is not the request role". Adding a required test changes policy. Adding "verification: review" is a clarification.
- Owner decision: test versus review mode, and whether the stub binding should become normative with the first hosted adoption.

**F5. The session-cleanup recipe destroys live sessions, and the iOS sentence is unsatisfiable by it.**
- Track/criteria: policy; R-H, R-E, R-C.
- Kind and severity: unsafe recipe; major. Status: confirmed on the text; platform behavior only partly verified. Confidence: medium.
- Evidence: `profiles.md` §2.2: "On launch without a session identifier, the application creates one and deletes all other sessions' data." and "A session identifier is held in tab-scoped storage (`sessionStorage` or shell equivalent)." Also: "Platforms that kill suspended processes (iOS) are documented as ending the session only by the end action or idle limit, not by process death." MDN: ["Opening a page in a new tab or window creates a new session"](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage), and "Closing the tab/window ends the session and clears the data".
- Failure case 1: the user opens the app in window A with unsaved output, then opens it in window B. B has no session identifier, so it deletes A's session data. Failure case 2 (unverified on a real iOS WebView): after process death the tab-scoped identifier is gone, so relaunch deletes the old session, contradicting the iOS sentence.
- Consequence: user data loss; the close warning ("Warn before close while unsaved output exists") shows the data matters.
- Strongest contrary reading: "all other sessions" means ended sessions only, and the exclusive lock marks live ones. This is the likely intent, but the sentence does not condition deletion on lock state or idle expiry, so it does not resolve the text.
- Smallest correction: delete only sessions that are expired (idle limit) or whose lock is not held. For iOS, say that session identity survives only if the shell persists the identifier. This clarifies existing intent for the first and changes policy for the second.
- Verification: a two-window page test and a documented process-death procedure. Owner decision: the interruption behavior on suspended-process platforms.

**F6. Mandated defaults versus C-24 budgets, and the standing-variant versus expiring-exception mismatch.**
- Track/criteria: policy; R-B, R-D, R-I.
- Kind and severity: contradiction without precedence (proportionality); major. Status: confirmed on text. Confidence: medium-high.
- Evidence: C-24: "Shipped runtime libraries add ≤ 5 kB gzip each and ≤ 20 kB gzip cumulative per release". Profiles §3.2/§3.6 make PGlite and Drizzle the `Store` default for browser-local and native-shell, and ADR-0002 acknowledges "a multi-megabyte WASM payload". C-25 says "use it or hold a recorded exception". The platform-model-remote snapshot warned that mandated packages "need an explicit precedence clause against the ≤5 kB gzip / ≤20 kB cumulative runtime budget (silence means the first mandated crypto import fails CI)". No hub normative text contains "precedence". Profiles §2.4 says backup-before-migrate "replaces the hosted rollback-block rule; the exception is recorded per §11 with owner and expiry". `AGENTS.md`: "Do not convert standing mandated-binding reviews into expiring exceptions."
- Failure case: a `device-durable` adopter using the default store breaches C-24 by orders of magnitude. The only route is an exception, which expires, yet the same standard calls the variant standing policy.
- Consequence: every adopter of these profiles needs a recurring expiring exception for what the standard itself prescribes, or ignores C-24 without authority.
- Strongest contrary reading: baseline §9.2 allows an exception "with measured before/after gzip numbers", and ADR-0002 accepts the cost. Neither resolves the lifecycle, because the exception form is an expiring one and C-24 omits the baseline's exception sentence.
- Smallest correction: add one precedence sentence (mandated profile defaults are measured against a profile-specific baseline; C-24 applies to additions beyond them), and describe the migration variant as a standing profile rule with a review date. This changes policy for C-24 and clarifies §2.4's intent.
- Verification: apply it to a synthetic device-durable profile and check there is no required exception. Owner decision: the size budget for default stores.

**F7. The artifact-contract verification list does not cover CSP, storage or network use, and overclaims on "no external reference".**
- Track/criteria: policy; R-F.
- Kind and severity: verification mismatch; major (the privacy and no-network promise is the profile's selling point). Status: confirmed on text. Confidence: medium.
- Evidence: `artifact-contract.md` §3 lists six "Verification assertions (build fails on any)": one file, XML well-formed, "No external resource reference (script, style, font, image, fetch target) of any kind", CDATA, no comments, gzip. None covers CSP presence, which §2 requires. Profiles §3.1 says "The no-network and external-resource assertions… apply to every `single-file` artifact", yet no network-API assertion exists. `coding-core.md` C-19 limits regex to "JSON, Markdown and the built artifact".
- Failure case: an artifact with the CSP tag removed, a `new WebSocket(url)` call in a script and `indexedDB.open` passes assertions 1–6. A computed fetch URL cannot be detected by static inspection.
- Consequence: the no-network and no-storage properties rest on runtime CSP and e2e tests, which are not named as verifiers. The standalone page says only "as much… as is statically detectable".
- Strongest contrary reading: CSP is the runtime enforcement, and the "enforcement" table delegates to a verifier script. The contract still lists CSP as a rule but not an assertion.
- Smallest correction: add an assertion "CSP meta present and matches §3.1", and restate assertion 3 as "no static external reference; dynamic requests are covered by CSP". Clarification of intent. Adding storage- and network-API pattern checks would be a policy change.
- Verification: run the verifier against the three synthetic artifacts above. Owner decision: whether to add API pattern checks.

## Experiments

| Test | Violating fixture | Control | Result |
|---|---|---|---|
| CSP page (Chromium 147, file://) | Exact §3.1 CSP: data: image, blob: worker, data: fetch | CSP plus `img-src data:; worker-src blob:` | Violating: image, worker and fetch blocked. Control: image loaded, worker ran. |
| Standards tests (`npm test`, Node 20) | existing negative tests (corrupted snapshot, broken link, reserved value, unknown binding) | Unchanged tree | 14 of 14 passed; negative cases fail as designed. |
| Validator fixtures A–E | records listed in F2 | A (minimal valid) | All accepted, including B–E. |

Not executed: any application-layer checker (none is standards-owned), other browsers, real iOS, and the pinned Node 22.

## Verdict (policy track only)

- **Gate: Ready for bounded pilot, conditional.** There is no confirmed critical defect and no 0 rating. Several majors (F1–F7) remain. The pilot is acceptable only if its scope excludes `hosted-durable` and `session` state, or if the owner issues interim clarifications for F1, F4 and F5. The owner should record exit conditions: F1, F2, F4 and F5 clarified.
- **Not ready for an owner release decision**, because of the open majors.
- Excluded from the verdict: lifecycle drafts, application adoption and any application compliance.

## Strongest argument against my verdict

The pilot gate may be too generous. F1 is a reproducible contradiction in the simplest profile, and F4 and F5 concern cross-user access and data loss, so a stricter reviewer would say "Revise before pilot". Also, I could not execute any application-layer checker, so the enforcement picture is incomplete.

## Strongest argument against my findings overall

F2 and F7 fault labels rather than behavior, and F6 may be an accepted trade-off. I kept them because each shows a rule that cannot be satisfied or verified as written.

## Other issues (not decision-driving)

- Stale status text (root `README.md`, `standards/README.md`, `architecture.md`, authority doc, ADR-0004 "Proposed") needs a precedence line or copy fix.
- The compliance review does not say reviews apply the pinned release.
- C-1 omits PURE-CORE; C-6 scope (all roles or PURE only) is unclear; C-27 says "expiry" and "review date"; the adoption template names `.architecture-exceptions.json` while C-27 names `EXCEPTIONS.md`.
