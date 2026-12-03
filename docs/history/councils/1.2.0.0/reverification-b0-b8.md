# Verification Report: Revisions B0–B8 and Commit 0d8b8d6

- **Revision:** `20e4923` on `proposal/language-and-environment-scope`. The diff is `22c0890..20e4923`; commit `0d8b8d6` is reviewed as new text.
- **Status:** this report is a recommendation only. It does not approve policy, authorize a pilot or adoption, or release anything.
- **Evidence:** reasons and reproductions are in [adjudication.md](adjudication.md). Seats are identified by letter only.

## Verdict

| Track | Verdict |
|---|---|
| Policy | **Revise before pilot** |
| Application evidence | Not evaluated (no application samples) |
| Draft lifecycle | Not applicable |

### What drives the verdict

1. **V-01 (critical, from B0).** An idle named `os-tool` session is deleted by any other invocation once the reclaim delay passes, before its idle limit, and the restored-window case of `os-app` is exposed in the same way. This contradicts §2.2.1's own End rule (`profiles.md:51`). The synthesizer reproduced it (`/tmp/council/rv-S-b0/results.txt`, T4: `data: MISSING`).
2. **No pilot statement.** There is still no owner pilot statement (D10).

### Moving to Ready for bounded pilot

All of the following are needed:
- **V-01 handled.** Either R1 is merged and verified, or the owner explicitly excludes named sessions and `os-app` window restore from pilot scope.
- **A D10 statement.** It names the apps, the authority (a branch commit), the controls, an owner and the exit conditions.
- **Majors isolated by controls:**
  - V-02: no Python `tooling`/`analysis` with C-extension packages under MU, or an interim owner ruling;
  - K-19: no Windows or Linux `device-durable`, or export-only durability disclosed;
  - Q-R2: no first-party C/C++.
- **Q-R1 controlled.** Either the browser discard test passes, or the pilot excludes `session` apps until it is run.

### Moving to Ready for owner release decision

All of the following are needed:
- V-01 and V-02 resolved. V-02 needs owner decision D6a.
- K-19 resolved (P4, owner decision D5).
- Q-R1 tested and Q-R2 decided.
- R3–R11 merged, or each recorded as an accepted minor.
- The B9 copy batch done (owner decision D9).
- A criterion re-rating with every relevant criterion at 2 or above.

## Targeted findings

The 21 items are 15 closed, 6 partially closed, 0 open and 0 regressed. Seat status is given as A/B/C.

| Finding | Change | Seats A/B/C | Final | What remains |
|---|---|---|---|---|
| K-02 widening | B0 | partial/partial/closed | **Partially closed** | Concurrent, killed and clean-close cases pass. The named or restored session case fails (V-01). |
| K-08 | B1 | closed/closed/closed | **Closed** | PT-15 "Check: the validator; review" still names the validator; copy fix in R11. |
| K-28 (fields) | B1 | closed ×3 | **Closed** | The prose part of K-28 is in B9. |
| K-04 | B2 | partial/closed/closed | **Closed** | Define "contract change" for a Zod-sourced schema (V-06). |
| K-05 | B2 | partial/closed/closed | **Closed** | The DDL-vs-Drizzle direction is V-06. |
| K-03 | B3 | closed ×3 | **Closed** | — |
| K-11 | B4 | partial ×3 | **Partially closed** | The Rust `rusqlite` and PGlite inventories match across seats (one entry each). Two gaps remain: Python C-extension packages (V-02, major), and how a Linux system library is classified (R11). |
| K-12 | B4 | closed ×3 | **Closed** | — |
| K-36 | B4 | closed ×3 | **Closed** | — |
| Q-04 | B4 | closed ×3 | **Closed** | — |
| K-18 | B5 | closed ×3 | **Closed** | The mismatched-user test is required only under `backend-service`, while the release note applies the rule to `apple-music` (R11). |
| K-07 | B5 | partial ×3 | **Partially closed** | `os-app`/`os-tool` + `hosted-durable` still exit 0. §5 restates the §3.1 constraint as only "not `browser-local`" (R7). |
| K-09 | B5 | partial ×3 | **Partially closed** | MU `language: cobol`, `reviewPaths: [""]` and `approvedBy: ""` exit 0 (R7). |
| K-06 | B6 | partial/closed/closed | **Partially closed** | The OmniUnit row imposes PT-2 migration items that PT-2 scope does not require (V-05). |
| K-14 | B6 | closed ×3 | **Closed** | Governance heading lost; copy fix in R11. |
| K-35 | B6 | closed/partial/closed | **Closed** | `9.9.9.9` and `1.2.0.0` exit 1. Tag and commit provenance is a new residual (V-07). |
| K-15 | B7 | partial/closed/closed | **Closed** | `python:analysis` exits 0. The MU burden is counted under K-11 / V-02. |
| K-16 | B7 | closed ×3 | **Closed** | — |
| K-17 | B7 | closed ×3 | **Closed** | — |
| K-30 | B7 | closed/partial/closed | **Partially closed** | The PT row conflicts with PT-3 on cross-binding contracts (V-04). |
| K-13 | B8 | closed ×3 | **Closed** | Malli (EPL-2.0) has one decision path. The duty wording is V-10. |

### Required tests

| Batch | Result |
|---|---|
| B0 | Fails for named sessions (V-01). Passes for concurrent, killed and clean-close cases. |
| B1 | Passes. `rg mandatedBindings` finds only historical text, and the `os-tool` privileges cases give 1 without the field and 0 for the control. |
| B2 | Passes. The three boundary cases are decidable, and all seats' `invoice`/`books` traces give one source per contract. |
| B3 | Passes. |
| B4 | Passes for Rust and PGlite. The Python sub-case fails (V-02). |
| B5 | Partial (K-07 residual). The identity case passes as a tabletop. |
| B6 | Partial (V-05). The `policyVersion` checks pass. |
| B7 | Passes. |
| B8 | Passes. |

### Scenarios

| Scenario | Result |
|---|---|
| 1 | Supported. |
| 2 | Supported as a tabletop. |
| 5 | Improved, with the residuals under V-07. |
| 7 | Supported. |
| 9 | Fails for named `os-tool` sessions (V-01). The unnamed and browser cases pass. Device-durable backup is pending P4. |

### Conflicts with released 1.1.1.0

None of B0–B8 changes P1–P3 text. Q-R1 concerns P1 itself and is not a B-change conflict.

## New findings register

Sources are given as seat finding IDs.

| ID | Sources | Severity (dissent) | Origin | Finding | Disposition |
|---|---|---|---|---|---|
| **V-01** | A RA-01, B RV-B1 | **Critical** (C not raised) | B0 `47efaeb` | §2.2.1 Cleanup deletes any lock-free directory older than the reclaim delay. A named `os-tool` session between invocations, or an `os-app` window awaiting restore, is lock-free but has not ended. | Accepted, reproduced. R1. |
| **V-02** | A RA-02, C N-02 | **Major** (B not raised) | Mixed: `8d71cfb` Python host row; restated by B4 `e6a4977` and B7 `66c1d7e` | `python.md:12` and MU-1b apply MU-3 (one typed-port module hides library types) to NumPy, pandas, PyTorch and `uharfbuzz` in `tooling` and `analysis`. This cannot be met, and `python.md:28` says role rules do not apply. | Accepted (K-11 residual). R2; owner decision D6a. |
| V-03 | B RV-B2, C N-01 | Minor (B: major) | Mixed: `0d8b8d6` and the pre-existing matrix | The TS Toolchain line allows Ajv standalone, but C-14, C-15 and TS-1 require Zod. | Accepted. R3. |
| V-04 | B RV-B3, C N-03 (1) | Minor (B: major) | B7 `0c483e4` | The class-table PT row omits PT-3 for `tooling`/`analysis` and PT-2/PT-3 for `platform-shell` at cross-binding contracts, against PT-3 and the release note. | Accepted. R4. |
| V-05 | A RA-04, C N-03 (2) | Minor | B6 `37aac09`, `0d8b8d6` | The release note and portability §3 require PT-2 migration items for single-binding OmniUnit. The Unicode-Explorer row ("need a JSON Schema source if they lack one") bypasses the cutover. | Accepted. R5; owner decision D3b. |
| V-06 | A RA-03 and I-3, C N-04 (duplicate bullets) | Minor | B2 `f2e128b`, `0d8b8d6`, owner record | Row source: "SQL DDL owns persisted rows" vs "Drizzle-sourced" vs `sql.md` "types are generated from it". The two row bullets duplicate each other. "Validator code only" is undecidable for a Zod-sourced schema. | Accepted. R6; owner decision D3a. |
| V-07 | A RA-05, C N-05 (1, 2), B K-09/K-35 notes | Minor | B1 `43a5a19`, B5 `ee4bf0e`, B6 `ba97554` | Validator false fails: `<…>` inside legitimate text, and `gnu17`. False passes: `c99`, `c++20` on C, MU `language: cobol`, `reviewPaths: [""]`, `approvedBy: ""`, `os-app`/`os-tool` + `hosted-durable`, `sourceTag` mismatch, fake `sourceCommit`. | Accepted, reproduced. R7. |
| V-08 | A RA-09, B RV-B5, C N-04 | Minor | `0d8b8d6` | The `jitless` instruction omits the Zod 4.4 floor and gives the wrong timing (ESM imports build schemas first). The CSP check can pass without running a validator. | Accepted (upstream sources seat-cited). R8. |
| V-09 | B RV-B4 | Minor | B4 `e6a4977` | The SQLite worked example is a `Store`, against §3.2's single Postgres dialect, with no exception note. | Accepted. R9. |
| V-10 | A RA-07, B RV-B6 | Minor | B8 `d277419` | C-26 "Accepted without conditions" can be read as waiving MIT notices, and the EPL duty list is incomplete (disclaimer and liability terms, "differing terms are ours alone"). Not legal advice. | Accepted. R10. |
| V-11 | A RA-08 | Minor | B4 `e6a4977` | MU-12 sanitizers on Rust unsafe regions need nightly `-Z` flags; `rust.md:9` pins stable. | Accepted, medium confidence. R9. |
| V-12 | A RA-06, C N-05 (3, 4) | Minor | B6 `de7ec83`, `37aac09` | The `## Application adoption` heading was deleted. The release note says 44 tests; 46 run. | Accepted, reproduced. R11. |
| Q-R1 | A | Unassigned | Released P1 | Browser discard or freeze may release the lock of a tab that will be restored. | Open question; test given in adjudication. |
| Q-R2 | Contract, A, C | Pending owner | Pre-existing in branch | The validator requires `exception` on first-party adapters, which MU-2 exempts. Reproduced (exit 1). | Owner decision. |

### Counts

- Critical: 1 (V-01).
- Major: 1 (V-02).
- Minor: 10 (V-03 to V-12).
- Open questions: 2 (Q-R1, Q-R2).
- Carried forward unchanged: K-19 (major, P4/D5 pending) and the B9 copy batch (minors, D9 pending).

## Revision list

Each change is small enough to review on its own.

| ID | Fixes | Smallest change | Depends on | Owner decision | Verification |
|---|---|---|---|---|---|
| **R1** | V-01 | In §2.2.1 Cleanup: "A named session, or an `os-app` window session kept for restore, is reclaimed only by its end command or after its idle limit, never by the reclaim delay." Record the session kind in the session directory. State the order: take the lock, then write the activity time. Add verification cases: an idle named session survives another invocation; a window restored after a crash keeps its data. | none; do first | None, because it implements the existing End rule. If named sessions are removed instead, the owner must choose that. | Re-run `/tmp/council/rv-S-b0/run.sh` with the corrected rule: T4 returns `data: ['step1']`, and T1–T3 and T5 are unchanged. |
| **R2** | V-02 | Add a MU-1b row for libraries used only by unshipped `tooling`/`analysis` code: an inventory entry (or none, per D6a), MU-15 and MU-16, and MU-7 only where the code parses untrusted input; no MU-3–MU-6. Align `python.md:12` and the Python host row. | none | **D6a**: how far MU reaches into unshipped classes, and whether their wheels are inventoried. | `uharfbuzz`/`brotli` (Unicode-Explorer) and a NumPy/PyTorch analysis are satisfiable with no exception. |
| R3 | V-03 | In TS C-14, C-15 and TS-1: "the boundary validator declared under PT-2 (Zod, Ajv standalone, or Drizzle-generated for rows)". Zod stays the default elsewhere. | none | None (applies the recorded owner choice). | An Ajv-only boundary and a hand-written Zod boundary each pass every TS row with no exception. |
| R4 | V-04 | Below the class table: "PT-2 and PT-3 apply to both sides of every cross-binding contract (C-30), whatever the class." In PT-3, for a data-file handoff, the shared fixtures are the valid and invalid data files. | none | Optional: confirm D2 for data handoffs. Seat C proposes PT-2 only. | Python→TS, shell↔web and single-binding TS cases decided the same way by the table, PT-3 and the release note. |
| R5 | V-05 | Change the OmniUnit row and portability §3 to "PT-2 migration items only for boundaries in PT-2 scope (none unless components are named under PT-1)". Align the Unicode-Explorer row with the cutover. | R4 | **D3b**: does OmniUnit name components under PT-1? The owner record implies conversion is intended. | Re-map all nine records; note and rules agree. |
| R6 | V-06 | Merge the two row bullets into one. Name the row source: committed migrations, or the Drizzle table definitions with generated migrations and a CI drift check. Define a contract change as a change to the accepted set or value semantics, so a Zod `.refine` triggers conversion. Align `sql.md` and the release note. | none | **D3a**: which artifact owns rows. | The `books` trace on Book-Converter (`drizzle-kit push`, no SQL files) and on apple-music (`drizzle-kit generate`) gives one answer each. |
| R7 | V-07, K-07, K-09 | Placeholder test: whole-string `^<…>$` or the template's exact strings. MU-8: an allowlist per language (`c17`, `c23`, `gnu17`, `gnu23`; `c++17` and later, `gnu++17` and later). Also: MU `language` limited to the binding set; non-empty `reviewPaths` items and `approvedBy`; `os-app`/`os-tool` `state` in {`none`, `session`, `device-durable`}, with §5 restating it; `sourceTag === "standards-" + policyVersion`. | none | None | `rv-S-mut` cases flip: false fails exit 0, false passes exit 1. The nine records still pass. |
| R8 | V-08 | "Zod ≥ 4.4, with `jitless` set before any schema is constructed (a first import, or `globalThis.__zod_globalConfig`). The e2e test registers its `securitypolicyviolation` listener before navigation and runs valid and invalid input through the built artifact." | R6 (same section) | None | A built single-file artifact under the real CSP: the supported setup gives no violation, and a misordered setup is caught. |
| R9 | V-09, V-11 | Present SQLite as a non-`Store` use (an import reader), or note the §3.2 exception. In `rust.md`, allow a pinned nightly CI job or Miri for MU-12. | none | None, unless SQL dialects are widened. | The worked example passes a profile review; the MU-12 route is executable on the pinned toolchains. |
| R10 | V-10 | C-26: "eligible without separate approval, subject to all license terms". Complete the EPL object-code duties. | none | None (optional counsel review). | A ClojureScript bundle shipped under MIT meets both C-26 and the EPL text. |
| R11 | V-12; K-08, K-11, K-18 residuals | Restore the heading; correct the test count; relabel the PT-15 check; classify Linux system libraries; extend the mismatched-user test to any service-credential call under `authenticated`, or narrow the release-note line. | none | None | Read each change against its failure case. |
| R12 | Q-R2 | Add `kind: boundary-adapter` with no `exception`, or relax the validator for adapters. | owner | **Q-R2 decision** | Adapter without exception → exit 0; first-party beyond the adapter without exception → exit 1. |
| T | Q-R1 | Run the headed-Chrome discard test from the adjudication. If it fails, prepare a P1 corrective release on `main`, separate from the branch. | none | Release authorization, if needed | Discarded tab keeps its data after a fresh tab opens. |
| — | K-19, B9 | Unchanged: P4 (D5) and the B9 copy batch (D9). | — | D5, D9 | As in the original revision plan. |
| V | All | Council re-check of the exact diff for R1–R12. | R1–R12 | — | Each failure case re-run; no new conflicting obligation. |

### Owner decisions needed

| ID | Decision |
|---|---|
| D6a | MU reach into unshipped Python `tooling`/`analysis`. |
| D3a | Row-source artifact. |
| D3b | OmniUnit PT-1 scope. |
| Q-R2 | Adapter kind. |
| D5 | Windows and Linux device-durable backup. |
| D9 | B9 values. |
| D10 | Pilot statement. |
| — | Whether to keep named `os-tool` sessions; R1 assumes yes. |
