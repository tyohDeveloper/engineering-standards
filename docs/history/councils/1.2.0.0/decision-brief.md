# Decision Brief: Standards Proposal 1.2.0.0

Model Council synthesis, Phase 2 (adjudication). Prepared 2026-12-02 for the decision owner. This is a recommendation only; it does not approve policy, authorize adoption, implement changes or release anything.

- Proposal: `proposal/language-and-environment-scope` at `8d71cfb6f60644080773e98e9ca5108015ad5659`.
- Baseline: released policy 1.1.0.0, `main` at `b3220efdb240222e73e7606d1d6ce057a43eb919`.
- Inputs:
  - three frozen first-pass reports and three frozen cross-examination responses (seats A, B, C);
  - the synthesizer's own checks in a disposable copy (`/tmp/council/work-S`, harnesses `/tmp/council/mut-S/run.mjs` and `run2.mjs`);
  - an independent re-run of the session-cleanup browser reproduction (`/tmp/council/k02-S/results-S.jsonl`).

## Verdict by track

| Track | Recommended verdict | Basis |
|---|---|---|
| Policy | **Revise before pilot** | A confirmed critical defect, K-02: the session cleanup rule deletes another live session's data. It is reproduced in a real browser by one seat and independently by the synthesizer, and all three seats confirm it after cross-examination. R-H is adjudicated 0. No seat and no adjudicated rating supports "Ready for owner release decision". |
| Application evidence | **Not assessed** (no samples supplied by contract) | Adoption records were read as metadata only. Nothing here certifies or faults any application. Record notes show that `book-converter` and `css-editor` do not yet implement §2.2 mechanics (recorded exceptions E-2 and E-3), so current deployed exposure to K-02 is unverified, not demonstrated. |
| Draft lifecycle | **Not applicable** (excluded by contract) | Not rated. |

Seat verdicts after cross-examination: A, B and C all say **Revise before pilot**. Seat A changed its verdict from "Ready for bounded pilot, conditional", driven only by K-02. Agreement is recorded but is not the basis. The basis is the executed reproduction plus the unconditioned text.

### Path to a bounded pilot

The only pilot-blocking defect is K-02. Under the rubric gate, the policy track could move to **Ready for bounded pilot** after three conditions are met:

1. Change P1 (the K-02 correction) is merged and verified against the browser reproduction.
2. The owner states pilot scope, authority, controls and exit conditions.
3. The eight remaining majors are isolated by that scope.

The scope exclusions in [revision-plan.md](revision-plan.md) § Pilot controls are proposals for the owner to accept or change. No seat found the package ready for a release decision, and eight majors remain release-gating.

## Decision-driving findings

| ID | Finding | Adjudicated | Origin | Why it drives the decision |
|---|---|---|---|---|
| K-02 | `session` cleanup deletes other live sessions' data | **Critical, confirmed** | Pre-existing in every release 1.0.0.0–1.1.0.0; branch widens to `os-app`/`os-tool` | Literal compliance silently erases unexported work that §2.2 promises survives a reload. The prescribed verification ("duplicate tab") cannot reveal it. Released policy, two adopted `session` apps. The fix is one clause plus one verification case. |
| K-08 | C-25/C-27/PT-15 claim "validator" checks and adoption-record fields that do not exist | Major, confirmed (3/3) | Mixed | Unenforceable mandatory claims. PT-15, MU-8 and `os-tool` (new) require writing fields that the record schema and template do not have. |
| K-04 | PT-2 neutral-schema cutover has two deadlines | Major, confirmed (3/3) | Branch | Whether an app that changes a boundary can adopt 1.2.0.0 is undecidable. `portability.md` line 58 confines the deferral to "elsewhere", contradicting the PT-2 migration sentence and the release note. |
| K-11 | MU-1 inventory scope unbounded; MU-8–MU-14 reach to third-party/WASM contradicts "first-party" header | Major, confirmed (3/3) | Branch | The first Rust, C, C++ or PGlite adopter gets different inventories and obligations depending on the reader. |
| K-18 | `backend-service` end-user identity undefined under service credentials | Major, confirmed (3/3); critical if multi-user service delegation is in scope | Branch | Confused-deputy path: RLS faithfully enforces a forged `user_id`. Owner scope decision needed. |

The other majors are K-01 (authority entry points), K-03 (universal PT-3 fixtures), K-19 (a false OS-backup guarantee on Windows and Linux) and K-20 (hosted backups don't cover blobs); see [findings-register.md](findings-register.md).

## Severity counts (adjudicated)

| Severity | Count | IDs |
|---|---|---|
| Critical | 1 | K-02 |
| Major | 8 | K-01, K-03, K-04, K-08, K-11, K-18, K-19, K-20 |
| Minor | 29 | K-05, K-06, K-07, K-09, K-10, K-12–K-17, K-21–K-23, K-25–K-37, K-39, K-40 |
| Suggestion | 2 | K-24, K-38 |
| Rejected | 1 | X-01 (C-15 `schemaVersion` on all inputs; the cited text does not exist) |
| Open questions | 2 open, 1 closed | Q-02, Q-04 open; Q-03 closed (no defect shown); Q-01 promoted to K-40 |

Compared with the Phase 1 proposal, six majors became minors after cross-examination: K-05, K-06, K-13, K-14, K-21 and K-22. One minor became a suggestion (K-24), and two new minors were added (K-39 and K-40). Each change and each dissent is listed in [adjudication.md](adjudication.md).

## Evidence limits

- **No application samples.** K-02, K-18, K-19 and K-20 consequences are policy-level: reproduced against a faithful model of the rule (K-02) or reasoned from text (the others). They are not observed in a shipped app.
- **K-02 reproduction** is a 22-line page implementing §2.2 literally, run in headless Chromium through Playwright, with a lock-checked control. It shows the rule's consequence, not any application's behavior.
- **External facts:**
  - The EPL identifiers are confirmed by the synthesizer through GitHub license metadata: ClojureScript EPL-1.0, Malli EPL-2.0, clj-kondo EPL-1.0, shadow-cljs EPL-1.0, and Clojure's readme names EPL 1.0.
  - The Windows Backup scope is confirmed from [Microsoft's Windows Backup page](https://support.microsoft.com/en-us/windows/back-up-and-restore-with-windows-backup-87a81f8a-78fa-456e-b521-ac0560e32338), which lists Desktop, Documents, Pictures, Videos and Music plus settings and does not mention AppData.
  - No legal opinion on EPL compatibility is given.
- **Tabletop two-reader tests** (K-04, K-05, K-11, K-21, K-22) were each played by one model taking both readings, not by independent readers.
- **Model diversity** is not exposed. Unanimity is not treated as three independent confirmations.
- **Hub validator results** are sampled mutations with controls. They do not establish the validator's full reach.

## Owner decisions needed

These are value, scope and authorization choices that the council cannot make. The council's recommendation is given in brackets.

1. **D1, K-02 released-policy fix.** Authorize a corrective release on `main`, separate from the proposal. Under `governance/versioning.md` a substantive fix is a third-component bump, so it would be 1.1.1.0, not the 1.1.0.1 one seat suggested. Also decide whether to tell the `book-converter` and `css-editor` owners not to implement the literal §2.2 cleanup before re-adopting. [Recommend yes to both; the pins do not change automatically.]
2. **D2, K-03 PT-3 scope.** Universal fixtures for every PURE/STATE module, or only PT-1-named components plus cross-binding contracts? If universal, at what granularity, and phased how? [The text as written is not supported by an explicit owner decision. Recommend scoping, or affirming universality with phasing, which would reduce K-03 to minor.]
3. **D3, K-04 PT-2 cutover.** Set the deadline for unchanged, changed and new boundaries, and decide whether a "migration item" is a C-27 exception (owner and expiry) or a lighter backlog record.
4. **D4, K-18 scope.** Is a multi-user `backend-service` reached with service credentials on behalf of end users in 1.2.0.0 scope? [If yes, a verified-delegation rule is a release precondition, and the finding would be critical without it.]
5. **D5, K-19 durability guarantee.** For `device-durable` on Windows and Linux, require a documented, supported backup route with a restore test, or downgrade the guarantee to export/import with disclosure.
6. **D6, K-11 MU inventory unit.** Decide whether the inventory covers direct incorporations only or transitive dependencies too, whether language runtimes are excluded, and which of MU-8–MU-14 reach third-party and prebuilt WASM code.
7. **D7, K-13 C-24 license clause.** Is it a gate or a preference? Is the weak-copyleft EPL stack accepted for Clojure/ClojureScript? [Seat B rates this major if the clause is a gate.]
8. **D8, K-15 Python analysis.** Is Python `analysis` in 1.2.0.0 scope (add the class), or is Python tooling-only for now (fix NN-2 and the MU table)? [Seat C rates this major if analysis is in scope.]
9. **D9, value choices in minors.** Is the Transit/EDN ban between Clojure and ClojureScript intended (K-31)? What is the AX-8 per-release screen-reader scope (K-25)? Do personal and offline builds need `os-app` signing (K-26)?
10. **D10, pilot authorization (optional, after P1).** If a bounded pilot is wanted, state its scope, its authority (branch commit, not a tag), the controls in the revision plan, an owner and exit conditions. Without that statement the verdict stays "Revise before pilot" even after P1.

## Package contents

- [adjudication.md](adjudication.md): accepted facts, rejected claims with reasons, unresolved disagreements.
- [criterion-matrix.md](criterion-matrix.md): per-seat first-pass and post-cross ratings, adjudicated rating, rationale.
- [findings-register.md](findings-register.md): one canonical entry per defect, with dissent and disposition.
- [scenario-log.md](scenario-log.md): the nine scenarios by seat, with the synthesizer's status.
- [enforcement-map.md](enforcement-map.md): sampled rules, claimed mode, actual evidence, violating and control results.
- [revision-plan.md](revision-plan.md): ordered small changes, with released-policy patches separated from branch-only fixes.
