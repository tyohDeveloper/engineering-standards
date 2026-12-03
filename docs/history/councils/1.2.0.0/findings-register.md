# Findings Register (Adjudicated)

The register has one canonical entry per underlying defect and covers the policy track only.

- Severity columns show first pass → cross-examination for each seat. A dash (—) means the seat did not raise the finding or take a position on it.
- Origin values:
  - **branch**: introduced in `b3220ef..8d71cfb`;
  - **pre-existing**: in released 1.1.0.0;
  - **mixed**: pre-existing text whose consequence the branch changes.
- The "Change" column refers to [revision-plan.md](revision-plan.md).
- Disposition values:
  - **Pilot-blocking**: must be fixed before any pilot;
  - **Release-gating, pilot control**: must be fixed before release; a pilot needs a scope control that isolates it;
  - **Fix before release**: must be fixed or documented as a residual before release;
  - **Optional**.

Original seat IDs: A F-01…F-20; B B-01…B-09; C F-C01…F-C11.

## Critical and major

### K-02 `session` cleanup deletes another live session's data
- Severity: A —→critical; B critical→critical; C —→critical. **Adjudicated: critical, confirmed.** Confidence: high on text and mechanism; medium on application exposure.
- Origin: **pre-existing** (identical at all release tags); the branch widens it to `os-app` and `os-tool`. Seats: B (raised); A and C confirmed in cross-examination. Original ID: B-01.
- Evidence:
  - `profiles.md` §2.2: "On launch without a session identifier, the application creates one and deletes all other sessions' data."
  - Survival promise: "Data survives reloads …".
  - Verification covers "duplicate tab" only.
  - Browser reproduction (A, re-run by the synthesizer): the literal rule loses S1's data while S1 holds its lock; the lock-checked control preserves it.
- Failure case: a user opens the app from a bookmark in a fresh tab while S1 has unexported work. S1's data is deleted, and S1's next reload finds nothing, without any warning. In `os-tool`, a second concurrent invocation can delete the first one's data.
- Strongest contrary reading: the cleanup is meant to collect abandoned sessions, and session data is ephemeral. It is rejected because the loss falls inside §2.2's own survival promise and the verification cannot reveal it.
- Exposure: `book-converter` and `css-editor` (pinned 1.0.1.1) declare `session` but record §2.2 mechanics as unimplemented (E-2, E-3). `book-converter` plans a Standalone `session` edition.
- Correction: delete only sessions whose writer lock is free (ended or crashed) or whose idle limit has passed. Add "fresh tab, or second instance, while another session is live" to the verification list. Define the `os-app`/`os-tool` equivalents of tab-scoped ID and lock.
- Dissent: none after cross-examination. **Disposition: pilot-blocking.** Change: P1 (released policy) and B0 (branch widening).

### K-01 Entry points contradict ADR-0004 authority
- Severity: A major→major; B major→major; C major→major. **Adjudicated: major, confirmed.** Confidence: high.
- Origin: **pre-existing**; the branch edits `standards/README.md` and keeps lines 3 and 8. Original IDs: A F-01; B B-03; C F-C01.
- Evidence:
  - `AGENTS.md` reading path → `README.md` "does not yet supersede that wiki" → `standards/README.md` line 3 "The unchanged v2.2 source snapshots … control if wording differs", and line 8 "`C-1`–`C-29`".
  - No written precedence rule exists (F6).
- Failure case: a cold-start agent resolves C-24 sizing in favor of the v2.2 hard ceilings, reversing a 1.2.0.0 decision, and misses C-30–C-49.
- Not critical: ADR-0004 and the tags give a usable authority control. C's ADR-0004-status sub-claim is narrowed (adjudication F7).
- Correction: copy edits that make the hub-is-authoritative statement explicit on the `AGENTS.md` path and mark the bootstrap prose historical. Do not edit the snapshots.
- **Disposition: release-gating, pilot control** (pilot instructions must name ADR-0004 and the branch commit). Change: P2.

### K-03 PT-3 conformance fixtures apply to every PURE/STATE module now
- Severity: A major→major; B —→minor; C major→major. **Adjudicated: major (as written).** Confidence: medium.
- Origin: **branch**. Original IDs: A F-05; C F-C02.
- Evidence:
  - Preamble: "The design rules (§1) apply to every application now."
  - PT-3: "Every PURE domain calculation … STATE transition and query contract has conformance fixtures … JSON files with `schemaVersion` … Check: a fixture inventory".
  - PT-2 is explicitly scoped; PT-3 is not.
  - Requirements decision 8 is an "owner request" that summarizes what was drafted. It also lists PT-2, which is not universal, so it does not establish universality (C).
- Failure case: a single-language TS tool with an empty PT-1 scope owes versioned JSON fixtures and an inventory for every module, at every PURE/STATE change, across nine apps.
- Dissent: B says minor, because fixtures may migrate C-22 inputs and no workload quantifies the burden.
- Correction: depends on owner decision D2. Either scope PT-3 to PT-1-named components and cross-binding contracts, or affirm universality at contract granularity with phasing (new modules first). Affirmation reduces this to minor.
- **Disposition: release-gating, pilot control.** Change: B3.

### K-04 PT-2 neutral-schema cutover has two deadlines
- Severity: A major→major; B major→major; C major→major. **Adjudicated: major, confirmed.** Confidence: high.
- Origin: **branch**. Original IDs: A F-05; B B-02; C F-C02.
- Evidence: PT-2 says "mandatory at every cross-binding boundary" and also "records a migration item and converts before its first port". `portability.md` line 58 confines Zod validity to "elsewhere". The release note says Zod apps "record a migration item … at their next adoption".
- Failure case: of three boundary cases (unchanged legacy, changed legacy, new), two are undecidable. Whether a "migration item" is a C-27 exception is unstated.
- Correction: depends on owner decision D3. State a deadline per case in PT-2, the TS section and the release note, and define the status of the migration item.
- **Disposition: release-gating, pilot control** (pilot apps without cross-binding boundaries, or the owner fixes the case rule for the pilot). Change: B2.

### K-08 Rules claim "validator" checks and adoption-record fields that do not exist
- Severity: A —→major; B major→major (narrowed); C major→major. **Adjudicated: major, confirmed.** Confidence: high.
- Origin: **mixed**. The C-25/C-27 check labels and the TS `mandatedBindings` row are pre-existing; PT-15, MU-8 and the `os-tool` privileges clause are new. Original IDs: B B-04; C F-C03.
- Evidence:
  - C-25: "tool-checked by the validator against the adoption record".
  - C-27: "Check: validator".
  - PT-15 lists `mandatedBindings`, and MU-8 says "recorded in the adoption record".
  - `os-tool`: "privileges … declared in the adoption record".
  - None of these fields exist in the template, in any record or in `validate.mjs`.
  - Narrowing: some apps declare app-local commands, for example `apple-music` `check:bindings` against `.architecture-bindings.json` (F11).
- Failure case: a new adopter cannot write the fields that PT-15, MU-8 and `os-tool` require, and a green hub run is read as C-25/C-27 evidence.
- Correction: relabel C-25/C-27 checks as "application-local command declared in `checks[]`, or manual review". Point PT-15 at `.architecture-bindings.json`. Add the MU-8 standard and the `os-tool` privileges either as validated record fields or as references to an authoritative declaration. Update the template.
- **Disposition: release-gating, pilot control** (pilot apps declare local checks explicitly). Change: B1.

### K-11 MU-1 scope unbounded; MU reach to third-party and runtime code inconsistent
- Severity: A major→major; B —→major; C major→major. **Adjudicated: major, confirmed.** Confidence: high on the ambiguity; medium on the burden.
- Origin: **branch**. Original IDs: A F-03; C F-C04.
- Evidence:
  - MU-1: "C and C++ libraries linked or loaded … unsafe regions … Rust `unsafe`".
  - § Writing C and C++: "These rules apply to first-party C and C++".
  - TS row: "MU-1–MU-4, MU-6, MU-8–MU-17".
  - MU-12: "every memory-unsafe component".
  - PGlite is the profile-default Store.
- Failure case: a Rust `rusqlite` tool and a TS PGlite app get different `memoryUnsafe` inventories and obligations under narrow and literal readings (tabletop by A, B and C).
- Correction: depends on owner decision D6. Define the inventory unit (direct incorporation, with transitive dependencies under MU-16 only), exclude language runtimes by default, limit MU-8–MU-14 to first-party code and adapters, and settle how prebuilt third-party and WASM builds are verified. Worked examples for both cases.
- **Disposition: release-gating, pilot control** (pilot excludes MU-incorporating components). Change: B4.

### K-18 `backend-service` end-user identity undefined under service credentials
- Severity: A major→major; B —→major; C —→major. **Adjudicated: major, confirmed; critical if D4 puts multi-user delegation in scope without a control.** Confidence: medium.
- Origin: **branch**. Original ID: A F-07.
- Evidence: §3.6 Identity default for backend-service is "Authenticated service or user credentials", while the Identity contract "Resolves current user identifier only". No clause forbids trusting a caller-supplied `user_id` (`rg` by A, B, C). Related: K-07 (`identity: none` validates) and K-39.
- Failure case: a front end calls with a service credential and a body `user_id`, and RLS enforces the forged subject.
- Correction: user scope derives only from a verified end-user credential or an authorized, verifiable delegation; otherwise the call is limited to service-only or seeded-owner actions. The test is a mismatched-user-claim fixture.
- **Disposition: release-gating, pilot control** (pilot excludes multi-user `backend-service`). Change: B5.

### K-19 `device-durable` "included in OS backups" not true by default on Windows and Linux
- Severity: A major→major; B —→major; C —→major. **Adjudicated: major, confirmed.** Confidence: medium-high.
- Origin: **mixed**. The §2.4 guarantee is pre-existing (Tauri on Windows and Linux was already allowed); the new `os-app` profile names `%LOCALAPPDATA%`/`%APPDATA%` and `$XDG_DATA_HOME`. Original ID: A F-08.
- Evidence: §2.4: "included in OS backups"; "Verification per release: … an OS backup-and-restore cycle". The Microsoft Windows Backup scope omits AppData (F14), and Linux has no standard OS backup.
- Failure case: a compliant Windows app relies on the guarantee, and the user loses data on machine migration. The release verification has no remedy when the test fails.
- Not critical: export and import are mandatory from the first release.
- Correction: depends on owner decision D5. State the guarantee per OS, or replace it with a documented, supported backup route plus restore test. Where only export is supported, disclose that.
- **Disposition: release-gating, pilot control** (pilot excludes Windows and Linux `device-durable`, or discloses export-only). Change: P4.

### K-20 Hosted backup and restore do not cover Blobs
- Severity: A —→major; B major→major; C —→major. **Adjudicated: major, confirmed.** Confidence: medium.
- Origin: **pre-existing**; the branch adds `backend-service` with `sql+json+blob` as default. Original ID: B B-08.
- Evidence: §2.5 says "server Postgres under the operator's backups" and "logical backups … tested restore". §3.2 says "Binaries live in `Blobs`, never in the database". No clause requires a blob backup or a row↔blob consistency check (F15).
- Failure case: the database restore test passes while user files are absent or come from another generation.
- Correction: backups and the tested restore cover every authoritative store, including Blobs, with a referential consistency check after restore. No multi-store transactions are prescribed.
- **Disposition: release-gating, pilot control** (pilot hosted apps without authoritative Blobs, or with blob restore tested). Change: P3.

## Minor

| ID | Title | Seats: first→cross | Adjudicated | Origin | Dissent | Disposition | Change |
|---|---|---|---|---|---|---|---|
| K-05 | PT-2 JSON Schema vs SQL DDL and WASM signatures | A —→minor; B (question)→minor; C major→major | Minor | branch | **C: major** | Fix before release; becomes major if the owner wants DDL to own SQL↔application contracts | B2 |
| K-06 | Release note understates adoption effects (VW/AX/PT on all nine apps) | A major→minor; B —→minor; C minor→minor | Minor (release-gating documentation) | branch | — | Fix before release | B6 |
| K-07 | Profile cross-dimension constraints not hub-checked; §5 "allowed values" is ambiguous | A minor→minor; B major→minor; C major→minor | Minor | branch (§5 wording pre-existing) | — | Fix before release (checks or a sentence) | B5 |
| K-09 | Adoption-record field-quality gaps (placeholders, blank fields, `cobol`, `checks: [{}]`) | A minor; B major (in B-04); C major (in F-C03); no cross change | Minor | branch | — | Fix before release | B5 |
| K-10 | Validator `required[]` list and anchor checks incomplete | C minor | Minor | pre-existing | — | Optional | P6 |
| K-12 | RS-1 "with an exception record" vs the MU declaration model | A minor→minor; B —→minor; C major→minor | Minor | mixed | — | Fix before release | B4 |
| K-13 | C-24 "permissive license" bar vs the EPL Clojure stack (EPL verified, F13) | A major→minor; B —→major; C —→minor | Minor | mixed | **B: major** | Fix before release; becomes major if D7 makes the clause a gate | B8 |
| K-14 | Stub promotion event undefined; SQL and Python triggers fired but stubs still say "Not normative"; release says "full … scope" | A major→minor; B major→major; C —→minor | Minor | mixed | **B: major** | Fix before release | B6 |
| K-15 | `python:analysis` cannot be declared although NN-2 and the MU table rely on it; `tooling` is strictly stricter (F12) | A (scenario)→minor; B —→minor; C major→major | Minor | branch | **C: major** | Fix before release; becomes major if D8 puts Python analysis in scope | B7 |
| K-16 | Rust binding says C-18 not applicable; trigger omits native UI | A minor→minor; B major→minor; C major→minor | Minor | branch | — | Fix before release | B7 |
| K-17 | `compute = kernel` reserved vs CK-1 first-class kernels | C major (combined); B mention | Minor | branch | — | Fix before release | B7 |
| K-21 | TP-3 aggregate pushdown vs C-5 single PURE source | A —→minor; B major→major; C —→minor | Minor | branch | **B: major** | Fix before release (one sentence plus test) | B9 |
| K-22 | "Unchanged" e2e suite across a port vs VW-3 platform automation | A —→minor; B major→major; C —→minor | Minor | branch | **B: major** | Fix before release (one-line definition) | B9 |
| K-23 | LM-7 user confirmation in headless profiles | A, C minor | Minor | branch | — | Fix before release | B9 |
| K-25 | AX-8 per-release, per-platform screen-reader pass: scope and burden | A, C minor | Minor | branch | — | Owner value (D9) | B9 |
| K-26 | `os-app` signing and signed updates for personal or offline builds | C minor | Minor | branch | — | Owner value (D9) | B9 |
| K-27 | `device-durable` forward-only migration framed as a per-app expiring exception | C minor; B (cross) keep minor | Minor | pre-existing; widened | — | Fix with K-12 pattern | P5 |
| K-28 | Templates and review procedures drift (`exceptionsDocument`, `sourceTag`, port list, MU languages) | A, B, C minor | Minor | mixed | — | Fix before release | B1 (fields), B9 |
| K-29 | Stale intra-branch cross-references; core does not link new rule sets | A minor; C major (inside F-C01) | Minor | branch | — | Fix before release | B9 |
| K-30 | Class matrix silent on MU/CK/LM/PT/VW/AX | A minor | Minor | branch | — | Fix before release | B7 |
| K-31 | PT-6 bans Transit/EDN between the split Clojure and ClojureScript bindings | A minor | Minor | branch | — | Owner value (D9) | B9 |
| K-32 | CK-7 shader source as DATA vs C-45 | A minor | Minor | branch | — | Fix before release | B9 |
| K-33 | CK-1 scope (tuple processing, graphics) and CPU-oracle burden | A minor | Minor | branch | — | Fix before release | B9 |
| K-34 | No line between tooling data preparation and domain calculation | A minor | Minor | mixed | — | Fix before release | B9 |
| K-35 | Promotion steps unspecified; unreleased or nonexistent `policyVersion` validates (`1.2.0.0` and `9.9.9.9` exit 0) | A, C minor; B major (in B-04) | Minor | branch | — | Fix before release | B6 |
| K-36 | MU-11 libc++ flag written as `_LIBCPP_HARDENING_MODE_FAST` (not a usable define; `cpp.md` is correct) | C minor; A (cross) agree | Minor | branch | — | Fix before release (safety-relevant copy) | B4 |
| K-37 | Core depends on unlinked baseline text; small core/TS gaps (C-6 allowances, PURE-CORE, §3.8 citation, TS C-3 lint omits STATE) | C minor | Minor | pre-existing (mostly) | — | Optional | P6 |
| K-39 | §3.3 "`authenticated` … Not required for any current application" vs `apple-music` `identity: authenticated` (new, F16) | A (cross) | Minor | pre-existing | — | Fix (copy) | P2 |
| K-40 | Profiles §3.6 requires `datastore-ownership.json` (and two other files) unconditionally, including `store = none` (Q-01 promoted) | C (cross) promote; B: an empty inventory is a low-cost reading | Minor | pre-existing | B: arguably acceptable as is | Fix before release ("when `store` is not `none`") | B9 |

## Suggestions

| ID | Title | Seats | Origin | Disposition |
|---|---|---|---|---|
| K-24 | State whether the LM-9 evaluation runs live; the release gate and LM-8 merge gate are compatible | A minor; C → suggestion | branch | Optional |
| K-38 | Hub CI `runs-on: ubuntu-latest` | A, C | pre-existing | Optional |

## Rejected

| ID | Claim | Raised by | Reason |
|---|---|---|---|
| X-01 | C-15 requires `schemaVersion` on every external input (CLI args, environment, third-party formats) | C (cross) | The quoted text is absent. C-15 requires `schemaVersion` only on "Documents" (adjudication F18). |

## Open questions

| ID | Question | Status |
|---|---|---|
| Q-02 | Does `backend-service` "stays backward compatible within a major version" refer to the API contract version or the four-part application version? (C) | Open: no seat answered it in cross-examination |
| Q-03 | WASM kernel PLATFORM-PURE vs CK-2 PLATFORM-AMBIENT (C) | Closed: kernel math vs device selection; optional cross-reference |
| Q-04 | MU-5 says `abort` and signal paths are "contained", while MU-7 permits in-process use with a reason. Can an in-process library's terminating failure be contained? (B, cross) | Open: one seat, tabletop. Ask before first native onboarding (B4). |
