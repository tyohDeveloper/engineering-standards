# Final re-check: standards 1.2.0.0 at e9db260

Revision: branch `proposal/language-and-environment-scope` at `e9db26076fbaedeeb6b0c44b40bfee91d114860a` (diff `230b731..e9db260`, 18 commits).

Inputs:
- the frozen final contract and the rubric;
- frozen seat reports A, B and C;
- the prior rounds' outputs.

The decisive claims were reproduced in my own clone (`/tmp/council/final-S`) and disposable harnesses: `final-S-b0` (session) and `final-S-dz` (Drizzle). Decisions rest on that evidence, not on seat votes. Ratings are not averaged.

## Gate verdict

**Revise before pilot, limited to the pilot statement.** The policy text itself meets the bar for a bounded pilot:
- no open critical defect;
- no open major defect in the rules;
- the exclusions isolate every untested area (Q-R1, macOS and Windows locks, `device-durable` off Apple platforms, C/C++ adapters).

`docs/pilots/1.2.0.0-pilot.md` does not meet that bar as written. Two major defects there make the trial incoherent, and the gate requires explicit exit conditions and controls:

1. **Exit trigger (major).** Line 47 ends the pilot at "the final council re-check verdict on the branch". This round is that re-check, and the pilot can start only after this verdict. Read literally, the pilot ends before it can produce evidence; any pilot change made afterwards would fall outside the statement's own authority.
   - Contrary reading: the author meant a later, post-pilot review, since the line continues "after which findings are folded into the release".
   - That reading is plausible, but the text names no such review and gives it no evidence requirement. Two readings with opposite outcomes do not meet the gate.
2. **C-25 and C-27 control (major).** Line 39 says these checks "run locally against the pinned SHA's validator". The rules themselves say "The hub validator does not check this rule" (`coding-core.md:114`, `:125`).
   - As written, the stated control passes green without checking the two rules that the pilot exercises for OmniUnit (line 21).
   - Contrary reading: the normative text names the right check. That reading helps a careful reader, but the control as written is still a false green.

Both are one-line fixes. Because the owner approved the pilot statement, the owner must re-approve the corrected text. After that, I recommend Ready for bounded pilot; a tabletop check of the three changed lines is enough, with no new council round.

The verdict is **not** Ready for owner release decision. That needs the pilot evidence, the untested areas run (Q-R1, macOS and Windows locks), and the minor fixes listed below.

## Reproduced decisive claims

| Claim | My result | Adjudication |
|---|---|---|
| B: Final-B2, exit trigger | Pilot :43–48 read against the contract's question (3). The earliest trigger is this verdict. | Major, confirmed as written. |
| B: Final-B1, C-25/C-27 via the validator | Pilot :39 against `coding-core.md:114` and `:125`, which state that the hub validator checks neither rule. | Major, confirmed. |
| A: FA-6, pilot `policyVersion` | Pilot :12 says "currently 1.1.1.0"; both `adoption/apple-music.json` and `adoption/omniunitconverter-calculator.json` pin `1.0.1.0` (`standards-1.0.1.0`). | Minor. The operative "keeps its approved version" wins over the parenthetical. |
| A: FA-1, inode reuse | On ext4, `rmdir` + `mkdir` reused the inode 200 of 200 times. In A's interleaving, run against my clone, the device and inode check passed on the replaced directory 200 of 200 times, and the starter's fresh directory was deleted 200 of 200 times. The text (`profiles.md:55`) relies on that identity check. | Minor. The deleted directory is still starting: it has no lock and no data. By the Lock identity rule the starter gets "missing" and retries, or at worst reports busy. A also showed that the repository tests never exercise the check. |
| R17-C1: `UNIQUE` under `push --strict` | U0: modeled `.unique()` passes (control). U1: `NULLS NOT DISTINCT` hand-edited into the migration, with plain `unique` in the definitions. The replayed catalog has `indnullsnotdistinct = true`, yet both steps pass (false green). U2: in sync, `{ nulls: "not distinct" }` in the definitions and the generated migration, with the same catalog. Step 1 passes; strict push plans `DROP` and `ADD CONSTRAINT`, then aborts on the TTY error, so the gate fails (false red). | Minor, a retained R17-C1 residual. The false green needs a hand edit of key options, which sit inside the declared "keys" scope; the migrations-path review label is the bounded control. The false red fails closed. |
| `--strict` without a terminal | The catalog was unchanged after the aborted push. | Confirmed, honestly stated. |
| Repository suites | `npm run validate` passes (41 files, 14 hashes, 72 Markdown files, 9 records). `npm test` passes 68 of 68. `STRESS_CONTROL=1 STRESS_SECONDS=10 npm run test:session`: 17 tests OK. The rule before R13 gave 17,814 saves, 697 under a stale lock and 3,561 lost; the current rule gave 21,658 saves, 0 under a stale lock and 0 lost. | Confirmed. |
| B and C: model resume (Final-B3 / F-C1) | `session_model.py:103–104`: `lock()` writes `meta` when it is missing, before `resume()` reads the age at :119. An expired session with no `meta` is therefore resumed. | Minor. The model fails the text it models (`profiles.md:51`); the text is correct. |
| A: FA-4, tags in CI | `validate.mjs:242` passes when the tag is missing; the workflow uses the default `actions/checkout`, which fetches no tags. | Minor. |
| A: FA-3, RLS tests | sql.md:24 cites "behavioural RLS tests (profiles §3.3)"; §3.3 defines none. | Minor. It matters for apple-music, which has hand-written RLS migrations. |

## Status of targeted findings

| Finding | Status | Note (seat dissent) |
|---|---|---|
| R16-B3 / R16-C2, lockless timing by directory | **Partially closed** | FA-1: inode reuse defeats the check, with no data loss (B and C: closed; they did not replay with inode reuse) |
| R16-B4, lockless re-check | Closed | All seats agree |
| RA13-3 / R13-03 / R13-B3, stress oracle | Closed | Roles, read-back and mutations are caught. Minor residual: errors after acquisition are not counted (B: partially closed) |
| R17-B2, ResourceWarning and contender fd | Closed | All seats agree |
| "It" wording | Open (trivial) | `profiles.md:53` still says "The OS releases it" (C: cosmetic) |
| R17-B1 / R17-C1 / R16-C1, drift step 2 | **Partially closed** | The structure-only scope is honest, and strict mode never applies changes. Residuals: U1 and U2, FA-2 (`--verbose`) and FA-3 (RLS) |
| R18, Miri vs FFI | Closed | Minor wording residual: Rust has no UBSan flag, so state which side runs UBSan (B: partially closed) |
| R19, validator | **Partially closed** | FA-4 (CI skips the tag check); FA-5 (`<stdio.h>` fails falsely); `/<owner>` and `owner/<name>` pass falsely; nothing decides an `os-tool` with no `application`-class binding (C: closed) |
| V-02 / D6a, Q-R2 / R12, K-19 / D5 | Closed | All seats agree, and the validator cases were executed |
| K-21 | Closed | B dissents: per-row SQL for a multivariable formula needs C-5 precedence. The C-46 equality test bounds it |
| K-22, K-23, K-24, K-26, K-31, K-32, K-33, K-34, K-40 | Closed | All seats agree |
| K-25 / D9 | **Partially closed** | `releases/1.2.0.0.md:42` still says "pending owner decision D9" |
| K-28 | Closed | B dissents: the AGENTS template lacks a pointer to PT-2/PT-3 when the PT-1 list is empty (suggestion) |
| K-29 | Closed | The stale D9 line is counted under K-25 |
| Q-R1, browser tab discard | NE | The pilot excludes `state: session`, so it does not block the pilot. It blocks the release decision (`book-converter`, `css-editor`) |

Count over 24 targeted groups: 19 closed, 4 partially closed, 1 open (trivial), 0 regressed. Q-R1 is NE.

## New findings (deduplicated)

| ID | Severity | Origin | Finding | Seats |
|---|---|---|---|---|
| F-1 | **Major** | `0988e16` | Pilot exit trigger is this verdict (pilot :47) | B major; C minor; A not raised |
| F-2 | **Major** | `0988e16` | Pilot control assigns C-25/C-27 to a validator that cannot check them (pilot :39) | B major; C minor; A not raised |
| F-3 | Minor | `0988e16` | Pilot `policyVersion` "currently 1.1.1.0"; the records pin 1.0.1.0 (pilot :12) | A, B, C |
| F-4 | Minor | `8446be7`, `7632bdf` | Inode reuse defeats the directory identity check; no test exercises it | A |
| F-5 | Minor | `7632bdf` | The model's `resume()` refreshes an expired session that has no `meta` | B, C |
| F-6 | Minor | `7632bdf` | The stress oracle does not count write errors after acquisition | B |
| F-7 | Minor | `f2d2382` | Without `--verbose`, `push --strict` prints no statements, so the exclusion list cannot be applied | A, C |
| F-8 | Minor | `f2d2382` | RLS on modeled tables has no route; the cited §3.3 RLS tests do not exist | A; B in part |
| F-9 | Minor | `9acda0e` | Tags are absent in CI, so the registry commit is unchecked there | A; B in part |
| F-10 | Minor | `9acda0e` | Placeholder regex: `<stdio.h>` fails falsely; `/<owner>` and `owner/<name>` pass falsely; `os-tool` binding class undecided | A, B, C |
| F-11 | Minor | `05f0a2c` | The Rust and C/C++ UBSan split is not stated | B |
| F-12 | Trivial | `e9db260` | Stale "pending D9" line; pilot says "LM rules if in use" while the release note says no application uses `LanguageModel` | A, B, C |
| R17-C1 residual | Minor | carried | `NULLS NOT DISTINCT` and expression defaults: false green with a hand edit, false red when in sync | A, B, C |

## Criterion matrix (policy track, branch as a whole)

| Criterion | Adjudicated | Seats A / B / C | Rationale |
|---|---|---|---|
| R-A Authority and status | 2 | 2 / 2 / 3 | Release commit pins, Draft status and ADR-0004 are explicit. F-3 and F-9 are bounded gaps |
| R-B Purpose and proportionality | 2 | 2 / 2 / 3 | `use: unshipped`, `boundary-adapter`, the AX-8 tiers and the CK-1 scope cut burden. No representative challenge recorded at the "demonstrated" level |
| R-C Precision | 2 | 2 / 1 / 2 | Resume, lock identity and the PT-9 driver resolve reproducibly. The pilot ambiguity is rated under R-J; the "it" wording is trivial |
| R-D Internal consistency | 2 | 2 / 1 / 3 | PT-6, CK-7/C-45 and LM-8/LM-9 are resolved. K-21 precedence and F-11 are minor and bounded |
| R-E Architecture integrity | 2 | 2 / 2 / 3 | TP-3 parameters and PURE-generated lookup tables keep single sourcing (K-21, K-34) |
| R-F Verification honesty | **1** | 2 / 1 / 2 | F-2: the pilot control names a check that cannot check its rules. Also F-4 and F-5 (the tests and model do not exercise the text), the R17-C1 false green, and F-9. Returns to 2 once F-2 is fixed |
| R-G Traceability | 2 | 2 / 2 / 2 | PT-9 assertions are fixed; LM-9 records live or recorded runs |
| R-H Data and security failure | 2 (medium confidence) | 2 / 2 / 2 | 0 lost saves in the stress runs; F-4 causes no loss. F-8 (RLS test undefined). Windows, macOS and Q-R1 are NE and fenced out of the pilot |
| R-I Exceptions | 2 | 2 / 2 / 3 | Boundary-adapter and unshipped entries need no expiring exceptions; C-27 is intact |
| R-J Change and adoption | **1** | 2 / 1 / 2 | F-1: the pilot's exit fires at its own start. F-3: wrong version stated. Records and pins are otherwise unchanged. Returns to 2 once F-1 is fixed |
| R-K Agent usability | 2 | 2 / 1 / 3 | The cold re-map of nine records and two pilot applications succeeded (all seats). B's score reflects F-2, which is counted under R-F |
| R-L Templates and maintenance | 2 | 2 / 2 / 2 | Templates match the validator. F-5, F-12 and the K-28 pointer are minor |

The dissent is kept as recorded. C rated six criteria 3, but its report records challenge results for few of them beyond the cold re-map. B's 1s for R-C, R-D and R-K rest on findings I count once, under R-F and R-J, or rate minor.

## Ordered fix list

| # | Fix (one line) | Blocks |
|---|---|---|
| 1 | Pilot :47: replace the first trigger with "a post-pilot council and owner review of the pilot evidence"; keep 2027-01-31 and the stop-on-incident rule (F-1). | **Pilot** (owner re-approval) |
| 2 | Pilot :39: "C-25 and C-27 are checked by application-local commands declared in `checks[]`, or by recorded manual review; the hub validator does not check them" (F-2). | **Pilot** (owner re-approval) |
| 3 | Pilot :12: "its approved `policyVersion` (1.0.1.0 for both pilot applications)"; in :22, drop "LM rules" or name the feature (F-3, F-12). | Release; best done in the same edit as 1–2 |
| 4 | sql.md:23 and :25: run `push --strict --verbose`. List key options Kit 0.31.x cannot round-trip (`NULLS NOT DISTINCT`, expression defaults) as review-label items with a catalog assertion (F-7, R17-C1). | Release; apple-music applies it as a pilot control |
| 5 | sql.md:24: define the behavioural RLS test (or cite §2.5 correctly), and say that modeled tables declare `.enableRLS()` and are never excluded (F-8). | Release; apple-music covers it by review during the pilot |
| 6 | §2.2.1 Directories without a lock file: hold the directory open from the reading and create the lock relative to it (`openat`), or compare its creation time too; add a test that keeps the mtime old across replacement (F-4). | Release |
| 7 | `session_model.py`: separate taking the lock from initializing `meta`, and add the expired no-`meta` resume case; count write errors after acquisition in the stress oracle (F-5, F-6). | Release |
| 8 | CI: `fetch-tags: true` (or `fetch-depth: 0`), or fail when `commit` is set and its tag is missing (F-9). | Release |
| 9 | `validate.mjs`: exempt `<name.h>`-style tokens; catch `/<…>` placeholders; decide in one line whether `os-tool` requires an `application` binding (F-10). | Release |
| 10 | rust.md:14: Rust ASan; the C/C++ side runs ASan and UBSan with a compatible runtime (F-11). | Release |
| 11 | Copy: `releases/1.2.0.0.md:42` (D9 is decided); `profiles.md:53` "releases the lock"; `profiles.md:217` placeholder wording; AGENTS pointer to PT-2/PT-3 (F-12, K-28). | Release |
| 12 | Run Q-R1 in headed Chrome, and run the session tests natively on macOS and Windows. | Release (and any expansion to session or `os-*` applications) |

Fixes 1 and 2 are needed for the pilot. For the owner release decision, the requirements are:
- fixes 3–12;
- the pilot's evidence and exit review;
- a criterion re-rating showing no rating below 2 and no open major finding.

## Evidence limits

Not tested by any seat or by me:
- Windows `LockFileEx` and macOS `flock`;
- NFS;
- Drizzle Kit 1.x;
- Postgres outside PGlite;
- headed Chrome (Q-R1) and live screen-reader passes;
- the pilot applications' own CI. I read no application repository this round.

Session results come from sampled schedules on Linux ext4, not a proof. B's error-accounting probe, B's K-21 multivariable case and C's `GENERATED` blind spot were not reproduced here.

## Addendum: tabletop check of c59d345 (owner-approved fixes 1–3)

Commit `c59d345` is the next commit after `e9db260` on the branch. It edits only the pilot statement and one line of the release note. In a fresh clone at `c59d345`, `npm run validate` passes and `npm test` passes 68 of 68.

| Finding | Change | Result |
|---|---|---|
| F-1 exit trigger | Pilot :47 now reads "a post-pilot council and owner review of the pilot evidence"; the 2027-01-31 deadline and the stop-on-incident rule are unchanged | **Closed.** The pilot can no longer end before it starts. |
| F-2 C-25/C-27 control | Pilot :39 now names application-local `checks[]` commands or recorded manual review, and says the hub validator does not check these rules | **Closed.** The control matches `coding-core.md:114` and `:125`. |
| F-3 pinned version | Pilot :12 now reads "1.0.1.0 for both pilot applications" | **Closed.** Matches both adoption records. |
| F-12, the copy items touched | "LM rules if in use" removed from pilot :22. The release note :42 now says the AX-8 scope is "set by owner decision D9" | **Closed** for those two items. |

No new problem was found. Two small items remain, both release-only:
- The AX-8 heading and the release note still say "before each release", while the AX-8 body gives a smoke test only for releases that change a view (part of fix 11).
- The pilot's Status line still shows only the original 2026-12-02 approval; recording the re-approval would help traceability (suggestion).

R-F and R-J return to 2, so every criterion is now rated 2.

**Recommended verdict: Ready for bounded pilot.** This is a recommendation, not an approval. The conditions are met:
- no open critical or major defect;
- scope, authority, owner, controls and exit conditions are explicit;
- the NE areas are excluded: Q-R1, macOS and Windows locks, `state: session` applications and the other listed exclusions.

The owner release decision still needs fixes 4–12, the pilot's evidence and its exit review, Q-R1, and native macOS and Windows runs.
