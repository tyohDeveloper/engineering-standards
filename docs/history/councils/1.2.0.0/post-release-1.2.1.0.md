# Council Round 2 — Post-Release Review of engineering-standards 1.2.1.0: Final Report

Synthesizer: S. Inputs are the contract (`/tmp/council/r2/contract.md`) and seat reports A, B and C. Seats are named by letter only.

Release under review: tag `standards-1.2.1.0` at `2152a128c06e7652583e2178fbd4fe0b48e97713`, in my own clone (`/tmp/council/r2/S-hub`).

Application evidence: OmniUnitConverter-Calculator `9a75c15f37ccdf9d0ba1d3fec8b7d460a9fd4ec6`, also in my own clone (`/tmp/council/r2/S-omni`).

Every mutation was made in scratch copies under `/tmp/council/r2/S-probe/`. Nothing was edited in `/tmp/es`, `/tmp/apps`, GitHub, or any seat's directories.

Method: findings are decided on reproduced evidence, not on seat votes. Severity follows the rubric's consequence definitions, the same practice as the earlier rounds:

- critical: a reachable data loss or double writer in declared scope;
- major: a named check that passes on real violations, or a material contradiction that obstructs correct implementation;
- minor: a localized defect with a clear reading or a bounded workaround.

## Verdict

**1.2.1.0 stands as the approved standard.** Keep the existing pins.

After adjudication, no critical or major finding remains on the policy track. The two policy majors raised by seat C (R2-C1, R2-C2) and the one raised by seat B (B-R2-01) are all real. Each was reproduced or confirmed, but each one's consequence is bounded, so all three are downgraded to minor (reasons in the register). They and the other policy minors go into a 1.2.2.0 patch release. The first three items in that patch are a priority: the browser cleanup lock (S-1), the OS-session resume rule and its reference model (S-2), and the validator's commit pin (S-4).

The application track has one **major**, O-1. OmniUnit's adoption record at `9a75c15`, which hub PR #37 copies into the hub, claims automated enforcement of C-6, C-12, AX-4, AX-6 and AX-7 that the named commands do not deliver. It also leaves active carve-outs out of `docs/EXCEPTIONS.md`. Under the hub's own EXCEPTIONS template, adoption is not complete while such carve-outs lack entries.

- **Merge PR #36 now.**
- **Hold PR #37** until OmniUnit fixes O-1 or records it honestly.

## Reproduction Summary

| Check | Result |
|---|---|
| Tag and SHA | `standards-1.2.1.0` → `2152a12…7713` (62 commits after `e9db260`) |
| `npm run validate` | Pass: 41 required files, 14 source hashes, 76 Markdown files, 9 adoption records (Node 20.20.2) |
| `npm test` | 72/72 pass |
| `npm run test:session` | 19 tests, OK (2 skipped: stress control and Windows-only), Linux ext4 |
| R2-C1 browser cleanup race, Chromium 1255 headless, the hub's `tests/browser-session/index.html` | Gated schedule (the cleanup's `locks.query()` snapshot is held until a woken tab has taken its lock and saved): the cleanup logged `deleted X`. The woken tab still held `session-X` and read back `null`. Same schedule with the cleanup taking `navigator.locks.request(…, {ifAvailable:true})`: data kept (`FRESH_LIVE_WORK`). Natural concurrent opens, no gate: **0/100** losses with the harness rule and 0/100 with the locked rule. |
| R2-C2 resume race, `tests/session-lock/session_model.py` | Cleaner deletes an expired retained session while `resume()` sits between its `isdir` check and `rmdir`: `resume` returns `ok` with data `None`. A plain resume of the same session returns `expired`. If `rmdir` lands between `isdir` and `meta()`, `resume` raises an uncaught `FileNotFoundError`, for both Cleaner and End. |
| R2-C2 text | Seat C quotes `profiles.md:52` as "resume fails and reports the session missing or expired rather than starting a fresh session under the old identifier". **That sentence is not in the tag or in any commit of the hub** (`git log --all -S`). The actual `:52` says an expired resume "is deleted in the deletion order, and a new session starts". |
| B-R2-01 SQL authority | `sql.md:3` is a "Not normative" stub, but `portability.md:21` (normative since 1.2.0.0) states both drift-check outcomes: regenerate fails on any new or changed migration, and replay fails if the result differs. Only the mechanics are stub-only: `--strict --verbose`, the exclusion list, catalog assertions and gate hygiene. |
| B-R2-02 OmniUnit `check:bindings` | Baseline passes. Each mutation was added to `formatting.ts` (outside the bound path) or applied to the bound importer: <br>– `await import('temporal-polyfill/full')`: exit 0 (false green);<br>– `import 'temporal-polyfill/full'`: exit 0 (false green);<br>– `require(…)`: exit 0 (false green);<br>– bound importer replaced by a comment naming the specifier: exit 0 (false green);<br>– static `import {…} from` and `export {…} from`: exit 1 (correct);<br>– the bound importer using double quotes: exit 1 (false red).<br>There is no such import in OmniUnit today. |
| A2-2 / R2-C3 C-12 | With `LIB_FILE_LENGTH_EXCLUDES`, `HOOK_FILE_LENGTH_EXCLUDES` and the hooks/pages/three-lib ignores neutralized, ESLint reports 6 files over the C-12 role limits, none with an EXCEPTIONS entry:<br>– `conversion-data.ts` 824/100;<br>– `formatting.ts` 213/100;<br>– `useConverterClipboard.ts` 328/150;<br>– `useLocaleHelpers.ts` 233/150;<br>– `useConverterController.ts` 165/150;<br>– `useCalculatorController.ts` 153/150.<br>`client/src/hooks/use-toast.ts` is about 159 lines and is ignored entirely. Only `UnitConverterApp.tsx` is covered, by E-9. |
| A2-2 C-6 | The record maps C-6 to `npm run lint`, which has no export-count rule. Export counting lives in `lint:size`, whose exclusion list (about 20 files, with rationales only in the script) includes `formatting.ts` (17 `export` lines) and `conversion-data.ts` (9). There are no EXCEPTIONS entries. |
| R2-C3 AX-7 | `accessibility.e2e.ts` scans only three tabs. The sources panel scanned on its own has 9 unbaselined `serious` violations: 1 `color-contrast` and 8 `target-size`. The panel has no `role="dialog"` or `aria-modal`, and Escape does not close it. The RPN-to-simple mode switch is a `<Label onClick>` with no keyboard access, so the simple pane is never scanned. |
| R2-C3 AX-6 | In `ar`, 14 of 24 `aria-label`s are still English: "Open help", "Open sources", "Main tabs", "Copy result", "Swap units", "Edit X register", and others. `rtl-locale.e2e.ts` checks layout and numerals, not accessible names. |
| AX-4 claim | No e2e uses `reducedMotion` or a large text size or zoom (`rg` over `tests/e2e`). |
| A2-1 / B-R2-03 / R2-C4 | At the tag, a record with `policyVersion` 1.2.1.0 and `sourceCommit` of forty zeros validates. With PR #36's one-line change, it fails with "sourceCommit does not match". |
| R2-C5 | An `apple-music` copy cut to `sql:schema` only, with `store`, `identity` and `network` all `none` under `hosted-durable`, validates. |
| PR #36 | Open and mergeable, 6/6 checks green. Its diff adds only `"commit": "2152a128c06e7652583e2178fbd4fe0b48e97713"` to the 1.2.1.0 entry. |
| PR #37 | Open and mergeable, 6/6 checks green. Its diff adds the OmniUnit record at 1.2.1.0, with the same automated claims for AX-2/AX-4, AX-6, AX-7, C-6 and C-12. |

## Adjudicated Findings Register

Track "Policy" means the hub text, harnesses or validator. "App" means OmniUnit or PR #37. Dissents are kept in the last column.

### Policy track

| ID (seat IDs) | Severity | Evidence | Fix | Target | Dissent |
|---|---|---|---|---|---|
| **S-1** (R2-C1) | **Minor** | `profiles.md:35` defines an ended session as one whose lock "is not held" and says a held session "is never deleted", but gives no mechanism. The reference `index.html` deletes after an unlocked `locks.query()` snapshot. The gated schedule deletes a session after its tab re-took the lock; the natural-schedule reach was 0/100. At the snapshot, the session's lock was free and its idle limit had passed, so by §2.2 its data was already deletable. The only extra loss is work the woken tab writes inside the cleanup's millisecond query-to-delete window. That is a violated invariant with bounded consequence, not credible loss of live data. | Cleanup takes `navigator.locks.request("session-"+sid, {mode:"exclusive", ifAvailable:true})` and re-reads the activity time inside the lock before deleting, mirroring §2.2.1. Update `index.html` and add a wake-during-cleanup case to `run.mjs`. | 1.2.2.0 (first) | C: **Major** (R-H 1). A, B: not raised. |
| **S-2** (R2-C2) | **Minor** | Reproduced: the race returns `ok` with empty data instead of `expired`, and `rmdir` between `isdir` and `meta()` raises an uncaught `FileNotFoundError`. The text it is measured against is not the text C quotes. Actual `:52` says an expired resume is deleted "and a new session starts". `:55` sends a resume that fails lock identity back to "creating the directory". So an empty session under the same name is what the text allows; only the status reported differs, and no live data is lost. The defects are an unstated reporting rule for a resume whose directory is missing or vanishes, and a crash in the reference model. | §2.2.1: state what a resume reports when its directory is missing or vanishes mid-resume (missing or expired, or a new session announced as new), and say whether a resume retry may create the directory. Model: catch `FileNotFoundError`, re-check existence on retry, and add deterministic Cleaner+Resume and End+Resume tests. | 1.2.2.0 (first) | C: **Major**, citing a sentence absent from the tag. A, B: not raised. |
| **S-3** (B-R2-01) | **Minor** | `sql.md:3` is "Not normative", but the obligation and both outcomes are normative in `portability.md:21`. Only the mechanics are stub-only (`--strict --verbose`, the exclusion list, catalog assertions, gate hygiene), and binding promotion makes stub mechanics advisory by design (`authority-and-release.md` §Binding promotion). Reading: the outcome is mandatory and the procedure is the reference way to meet it. B's major did not consider `portability.md:21`. | Status line of `sql.md`: "The drift-check outcome is normative through portability §1 (`PT` SQL schema rule); the procedure here is the reference implementation until promotion." Promote at the first SQL adoption. | 1.2.2.0 | B: **Major** (R-D 1). A, C: not raised as authority (C R2-C8 minor: untried). |
| **S-4** (A2-1, B-R2-03, R2-C4) | Minor | `approved.json:12` has no `commit` for 1.2.1.0, so `validate.mjs:275` skips the pin check, and a forty-zero `sourceCommit` validates at the tag. #36 closes it on `main`. | Merge #36. In `validate.mjs`, when `commit` is absent, compare against `tagCommit(release.tag)` in a git checkout, and fail outside one. | #36 now; 1.2.2.0 | Agreed by all three. |
| **S-5** (R2-C5) | Minor | The validator accepts `hosted-web` with only a `schema` binding, and `hosted-durable` with `store`, `identity` and `network` all `none` (reproduced). | Require an `application`-class binding for every packaging that ships code. Enforce profile invariants (`hosted-durable` ⇒ store ≠ none, network ≠ none; `sql:schema` ⇒ an sql store). | 1.2.2.0 | C only; reproduced. |
| **S-6** (A2-3) | Minor | `profiles.md:179` says "The hub mandates no specific library at present". `:158` says Better Auth, CASL and argon2 come "per the companion page's mandated bindings", and `typescript.md:37` lists `uuid` v7 as mandated. | Say these are defaults recorded as `team-editable` unless the owner declares them `org-mandated`, and align `typescript.md:37`. | 1.2.2.0 | A only; confirmed. |
| **S-7** (A2-4, R2-C6) | Minor | No Store-engine field for `os-*` and no Rust schema source or drift route. `templates/STANDARDS-ADOPTION.json:27` shows `scope` as an array where `"none"` is required. The `rust.md` stub lacks the C-30–C-49 mapping. | Add the field or text, fix the template, and finish `rust.md` before the first Rust adoption. | 1.2.2.0 (templates); later (Rust) | A, C. |
| **S-8** (A2-5, R2-C7) | Minor | 19 component rules have no `Check:` clause: NN-1–6, GR-1–5, VC-1–3, TP-1–4 and LM-2, found by my own scan. AX-7 does not say whether overlays, dialogs and toggled panes are "views" for the scan (O-1 shows the cost). | Add `Check:` clauses. AX-7: "each view, including dialogs, overlays and alternate panes reachable from it". | 1.2.2.0 | A, C. |
| **S-9** (A2-6, R2-C8) | Minor | The scope of the `sql.md` exclusion list is ambiguous, there is no Drizzle Kit version pin, and the drift, round-trip and RLS rules are untried on any application (`releases/1.2.0.0.md:71`). | Pin the Drizzle Kit version beside the exclusion list and tighten the list's wording. Exercise in the apple-music or book-converter adoption before promotion. | 1.2.2.0 text; adoption | A, C (B ran RLS on PGlite: works). |
| **S-10** (B-R2-07, R2-C6 templates) | Minor | The AGENTS template lacks AX-9, the PT-1/4/5/6/9 items and a §2.2.1 pointer. The EXCEPTIONS template lacks the AX-7 baseline fields (checker version, view/rule/element). The `ARCHITECTURE` template's VW-4 line is unconditional. | Template updates. | 1.2.2.0 | B, C. |
| **S-11** (A2-7, B-R2-08, R2-C10, R2-C11, plus the release-note side of B-R2-02) | Copy | – `npm ci` fails because there is no lockfile; README should say `npm install` or `npm test`.<br>– `README.md:27` and `releases/1.2.0.0.md:11` omit Windows.<br>– `README.md:44` still reads "draft: 1.2.0.0", and `CHANGELOG.md:24` still calls it a draft note.<br>– The pilot line reads `push --strict` without `--verbose`.<br>– `releases/1.2.1.0.md:16` says OmniUnit's `check:bindings` "fails on a version, integrity or import mismatch", but that holds only for static imports. | Copy edits. | 1.2.2.0 | – |

### Application track (OmniUnit `9a75c15`, PR #37)

| ID (seat IDs) | Severity | Evidence | Fix | Target | Dissent |
|---|---|---|---|---|---|
| **O-1** (A2-2, R2-C3, B-R2-04) | **Major** | The record lists automated checks that do not check what they claim, which makes it a false green at the record level:<br>– **C-12:** 6 unexcepted overages hidden by config exclusions.<br>– **C-6:** mapped to an ESLint run with no export rule; the real counter excludes about 20 files without exceptions.<br>– **AX-7:** the scan skips the help and sources panels and the simple pane, and 9 serious violations on sources are unbaselined.<br>– **AX-4:** no reduced-motion or large-text test.<br>– **AX-6:** 14/24 accessible names stay English in `ar`.<br>Carve-outs missing from `docs/EXCEPTIONS.md`: the lint exclusion lists, global ignores, the `temporal.ts` inline EXCEPTION, `react-hooks` disables with `reportUnusedDisableDirectives: 'off'`, and the zero-argument `localeCompare` calls noted only as issue #25. `templates/EXCEPTIONS.md:25` makes adoption incomplete while they lack entries. #37 copies these claims into the hub. | Either fix the code (split files, scan every view and overlay, localize names, add reduced-motion and 200% tests), or re-label as `manual-review` and add expiring entries (E-15 onward) for each carve-out. Then re-point `applicationCommit` in #37. | OmniUnit; then #37 | A: Minor. C: Major. B: AX-4 part minor. |
| **O-2** (B-R2-02) | Minor | `check-bindings.mjs` is a regex over TS source: C-19 allows regex only for JSON, Markdown and the built artifact. It misses dynamic imports, side-effect imports, `require` and comment-only importers, and gives a false red on double quotes (reproduced). No violation exists today, and the common static form is caught. That is a partial check, not an inert one, so minor. | Use AST imports (TypeScript compiler API or `es-module-lexer`) and add the six mutations above as negative controls in CI. | OmniUnit | B: **Major** (R-F 1). |
| **O-3** (R2-C3 items 1, 3) | Minor | The mode switch is a `<Label onClick>` with no keyboard access (AX-3). The help and sources panels are not dialogs and have no Escape or focus handling (AX-2/AX-3). | Make the switch a `<button>`; make the panels dialogs. Until then, add baseline or EXCEPTIONS entries. | OmniUnit | C only; confirmed. |
| **O-4** (B-R2-06, R2-C9, A2-8, R2-C3 item 3) | Minor | – `build.yml:24` runs the merge gate on `ubuntu-latest`, while E-10 covers only e2e.<br>– `build.yml` uses Node 20 while `@axe-core/playwright` 4.14.1 needs Node 22.12 or later (EBADENGINE); release uses 22.<br>– E-11 is cited from closed E-1 but appears in neither table.<br>– The record keeps C-41 as `manual-review (E-7)` though E-7 is closed.<br>– The record has C-2 as `manual-review`, while `CODING-STANDARDS.md` says automated. | Pin runners or widen E-10, move CI to Node 22, restore E-11 or close it properly, and reconcile the record. | OmniUnit | – |
| **O-5** (B-R2-05) | Minor, not reproduced | No AX-8 release receipt or checklist. I did not check this independently; the record lists AX-8 as `manual-review`. | Commit a pass receipt per release tier. | OmniUnit | B only. |

## Criterion Matrix (Policy Track, `standards-1.2.1.0`)

Scale: 3 demonstrated, 2 workable (minor and bounded), 1 material revision, 0 blocking. Ratings are adjudicated, not averaged.

| Criterion | A | B | C | **Adjudicated** | Basis |
|---|---|---|---|---|---|
| R-A Authority and status | 2 | 2 | 2 | **2** | Tags and approvals are explicit. S-4 is a pin window closed by #36. Stub status (S-3) resolves through `portability.md:21`. |
| R-B Purpose and proportionality | 2 | 2 | 3 | **2** | No new evidence demonstrates more than workable proportionality. C's 3 is kept as a dissent. |
| R-C Precision | 2 | 2 | 2 | **2** | S-2 (resume reporting), S-6 and S-9 leave two readings, each with a clear default. |
| R-D Internal consistency | 2 | 1 | 2 | **2** | B's 1 rested on S-3, which `portability.md:21` resolves. S-6 is a localized contradiction. |
| R-E Architecture integrity | 2 | 2 | 3 | **2** | Holds. C's 3 is kept as a dissent. |
| R-F Verification honesty | 2 | 1 | 2 | **2** | The hub suites hold (72/72, 19 OK). The validator gaps (S-4, S-5) are bounded. B's 1 rested on O-2, an application check, and O-1 is also application-level. |
| R-G Traceability | 2 | 2 | 2 | **2** | Unchanged. |
| R-H Data and security failure | 2 | 2 | 1 | **2** | Both races (S-1, S-2) reproduce, but only in forced schedules (0/100 natural for S-1) and only on data already past its idle limit or being ended. Fixing them is the first patch item. C's 1 is kept as a dissent. |
| R-I Exceptions | 2 | 2 | 2 | **2** | The policy holds. Hidden carve-outs are an application failure (O-1). |
| R-J Change and adoption | 3 | 2 | 2 | **2** | Re-pin rules are clear, but the tag's pin gap (S-4) and the overstated adoption record in #37 keep this below demonstrated. A's 3 is kept as a dissent. |
| R-K Agent usability | 2 | 2 | 2 | **2** | Template gaps S-7 and S-10. |
| R-L Templates and maintenance | 2 | 2 | 2 | **2** | S-10, S-11. |

Application track (informational): OmniUnit at `9a75c15` builds and passes its own gates (seat C: 2,156 unit tests, 21/21 e2e). Its record does not meet the hub's honesty bar for C-6, C-12, AX-4, AX-6 and AX-7, and it is not acceptable for #37 as submitted.

## 1.2.2.0 Patch Contents

All items are patch-level: clarifications and harness or validator fixes, with no new obligations for applications that already behave correctly.

1. **S-1:** browser cleanup acquires the session lock (`ifAvailable`) and re-checks activity inside it. Update `index.html` and add a wake-during-cleanup case to `run.mjs`.
2. **S-2:** §2.2.1 Resume states what a missing or vanished directory reports, and whether a resume retry may create the directory. `session_model.py` handles `FileNotFoundError`. Add two deterministic race tests.
3. **S-4:** the validator falls back to the tag commit when `commit` is absent (needs #36 merged first on `main`).
4. **S-5:** validator profile invariants and the required `application` binding.
5. **S-3:** the `sql.md` status line ties the outcome to `portability.md:21`; pin the Drizzle Kit version (S-9).
6. **S-6:** wording on mandated and default libraries.
7. **S-8:** `Check:` clauses for the 19 component rules; AX-7 view scope includes overlays and alternate panes.
8. **S-7, S-10:** template fixes (`scope: "none"`, AGENTS AX-9/PT/§2.2.1, EXCEPTIONS AX-7 fields, conditional VW-4).
9. **S-11:** copy (README draft line, Windows, `--verbose`, the `releases/1.2.1.0.md:16` claim, `npm ci`).

Owner approval is required as usual; I recommend, but do not approve.

## What OmniUnit Must Fix (Before #37)

1. **O-1:** for each of C-6, C-12, AX-4, AX-6 and AX-7, either deliver the automated check or re-label it `manual-review`. Add expiring EXCEPTIONS entries for every lint exclusion, global ignore, inline EXCEPTION, `eslint-disable` and the `localeCompare` issue. Extend the AX-7 scan to the help and sources panels and the simple pane, then baseline or fix the 9 sources-panel violations. Localize the 14 English accessible names, or record them.
2. **O-3:** make the mode switch keyboard-operable and make the panels proper dialogs (or record them).
3. **O-2:** make `check:bindings` AST-based, with negative controls.
4. **O-4:** fix CI runner and Node versions, restore E-11, and correct the C-41 and C-2 record rows.
5. **O-5:** add an AX-8 receipt.
6. Then push a new `applicationCommit` and update #37.

## Hub PRs #36 and #37

- **#36: merge now, before anything else.** It is a one-line, mechanically correct pin (`2152a12…7713`) with green checks. It closes S-4 on `main`: I confirmed it turns a fake `sourceCommit` from pass to fail.
- **#37: hold.** Its record repeats O-1's overstated automated claims. Rebase it onto `main` after #36, so the pin check applies to it. Re-point it to the OmniUnit commit that fixes or honestly records O-1 (and preferably O-3 and O-4), then re-run validation. O-2 may be closed in the same OmniUnit change or recorded as an exception.

## Ordered Next Actions

1. Merge hub PR #36 (owner).
2. Mark PR #37 on hold and point it at this register's O-1 to O-4.
3. OmniUnit follow-up PR for O-1 and O-3 (code fixes or honest `manual-review` plus E-15 onward), then O-2 and O-4.
4. Draft 1.2.2.0 with S-1, S-2 and S-4 first, then S-5, S-3, S-6, S-8, S-7, S-10 and S-11. Re-run `npm test`, `npm run test:session` and the headed `tests/browser-session/run.mjs`, including the new wake-during-cleanup case.
5. Update #37 to the fixed OmniUnit commit (at 1.2.1.0, or at 1.2.2.0 if it lands first), re-validate and merge.
6. Start the apple-music or book-converter adoption to exercise the SQL drift, round-trip and RLS rules (S-9) before promoting `sql.md`.
7. Finish `rust.md` (S-7) before any Rust adoption.

## Evidence Limits

- S-1 was run headless, not headed. The gate was injected to reach the window, and the natural-schedule estimate is 100 trials of simultaneous opens, not browser session restore.
- S-2 was run on Linux ext4 only.
- OmniUnit accessibility checks ran against the built `dist/public/index.html` from `file://`, not the dev server. The aria-label count (14/24) differs from seat C's (16/25) because the page state and the counting rule differ.
- I did not re-run OmniUnit's full build, its 21 e2e tests or its license gate; seat C reports them passing.
- I did not run the SQL drift gate on an application, because none exists (S-9).
- O-5 (AX-8 receipt) was not independently checked.
