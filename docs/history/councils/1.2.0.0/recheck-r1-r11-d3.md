# Re-check report: commit a4cc14c

Branch `proposal/language-and-environment-scope` at `a4cc14ce020ed8a3610bb4f3275a5cbd835246ed`, diff `20e4923..a4cc14c` (11 commits, R1 and R3–R11 with owner decisions D3a and D3b). Inputs: the frozen re-check contract, the rubric, the re-verification output, and seat reports A, B and C. The decisive claims were reproduced in a separate clone (`/tmp/council/rc-S`); see `adjudication.md`.

## Gate verdict

| Track | Verdict | What drives it |
|---|---|---|
| Policy | **Revise before pilot** | One confirmed critical defect, RC-B1: the writer lock sits on a file inside the deletable session directory, so after an end or an idle-limit cleanup, a process can hold a lock on the deleted file while a new process locks the new one. Two writers then share one session, and a save that was reported as successful is silently lost. Reproduced with real `flock` and no injected delay (15 of 1,696 stressed saves). Also, there is no D10 pilot statement. |
| Draft lifecycle | Not re-tested | Unchanged in this diff. |
| Application evidence | Not evaluated | The only application code read was apple-music, for RC-A3. |

RC-B1 has been in §2.2.1 since before R1; R1 did not cause it, and all earlier rounds missed it. The fix is small (R13). Under the rubric, a confirmed critical defect keeps the verdict at Revise before pilot even though no current application declares `os-app` or `os-tool`. Proceeding anyway would be an explicit owner exception, not a pass of the gate.

## Status of targeted items

| Item | Revision | Final status | Basis |
|---|---|---|---|
| V-01 | R1 | **Closed** | The idle named session and the restored window keep their data. All three seats reproduced this, and so did the reference model. RC-B1 is a separate defect that was already present. |
| V-03 | R3 | Closed | All three seats agree. Copy residual (implicit Ajv outside PT-2 scope; typo at `typescript.md:13`) goes to the B9 copy batch. |
| V-04 | R4 | Closed | All three seats agree. |
| V-05 | R5 + D3b | **Partially closed** | `portability.md:16` makes a "component newly named under PT-1" new, so it must comply on adoption. `releases/1.2.0.0.md:48` makes OmniUnit's core schemas deferred migration items. D3b created this conflicting obligation (RC-B3 / RC-A2, minor). |
| V-06 | R6 + D3a | **Partially closed** | The single-source rule is coherent, but `portability.md:21` names `drizzle-kit check` as a drift check, and that command cannot detect drift (RC-B2, major, reproduced). The apple-music row also omits the new drift-check duty (RC-A3, minor). |
| V-07 | R7 | **Partially closed** | 10 of 12 sub-cases flipped as intended. Remaining: `approvedBy` "Name <email>" still exits 1, and a fake 40-hex `sourceCommit` still exits 0. New: an embedded placeholder ("see <URL …>", "/<owner>/<repo>/") now exits 0. |
| V-08 | R8 | Closed | Upstream PRs and the v4.4.0 tag confirm the wording. Seat A ran it in Chromium. |
| V-09 | R9 | Closed | All three seats agree. |
| V-10 | R10 | Closed | All three seats agree. |
| V-11 | R9 | **Partially closed** | The nightly sanitizer job is fixed, but `rust.md:14` offers "or under Miri" for FFI adapters. Miri cannot run C FFI, and MU-12 requires ASan and UBSan (RC-B5 / RC-A4, minor). |
| V-12 | R11 | Closed | All three seats agree. |
| K-07 residual | R7 | **Partially closed** | `hosted-durable` under `os-app` or `os-tool` now exits 1. An `os-app` whose only binding is `platform-shell` still exits 0, although §3.1 requires an `application`-class binding (minor). |
| K-08, K-09, K-11 (Linux), K-18 residuals | R7, R11 | Closed | Reproduced for K-09 (cobol, `reviewPaths: [""]`, empty `approvedBy`). The others are text checks, and the seats agree. |

Count, over 16 targeted items: 11 closed (V-01, V-03, V-04, V-08, V-09, V-10, V-12; K-08, K-09, K-11, K-18), 5 partially closed (V-05, V-06, V-07, V-11, K-07), 0 open, 0 regressed. `npm run validate` passes, and `npm test` passes 57 of 57.

## New findings register

| ID | Severity | Finding | Seats |
|---|---|---|---|
| RC-B1 | **Critical** | §2.2.1 lock-file race. The lock lives inside the directory that End and Cleanup delete, and nothing checks the lock's identity after it is taken. A process that has opened the old lock file, then locks it after the directory is deleted and recreated, holds a detached lock. Two processes then write the same session; one writer's reported save is lost, in either direction. | B critical; A minor (RC-A1, same mechanism); C did not test end and restart |
| RC-B2 | **Major** | `drizzle-kit check` is named as a CI drift check, but it reads only the migration folder. With an unmigrated column it exits 0; regenerating and diffing exits 1. This is a false green, and it conflicts with `sql.md:19`. | B major; A and C did not test it |
| RC-B3 / RC-A2 | Minor | OmniUnit: "newly named under PT-1" (comply now) vs the release note (migration items). The owner record points to deferral, and converting now satisfies both texts. | B major, A minor |
| RC-A3 | Minor | The apple-music release-note row omits the D3a drift check. The application's `scripts/check-migrations.ts` and workflows never regenerate and diff. | A |
| RC-B4 / RC-01 / RC-A1 | Minor | Session refinements: (a) resuming a named session directly returns data past its idle limit; (b) only writes count as activity; (c) creating a missing lock file resets the directory time of a directory with no recorded kind, so it is reclaimed only after twice the idle limit; (d) a probe can make a concurrent same-ID start report busy for no reason. | B, C, A |
| RC-B5 / RC-A4 | Minor | Miri offered for FFI adapters (see V-11). | B, A |
| V-07 / K-07 residuals | Minor | Validator: `Name <email>` false fail; fake `sourceCommit`, embedded placeholders and platform-shell-only `os-app` false passes. | A, B, C |

## Revision list (continuing from R12)

| ID | Fixes | Smallest correction | Depends on | Owner decision |
|---|---|---|---|---|
| **R13** | RC-B1 (critical) | `profiles.md` §2.2.1 Writer lock: "After taking the lock, confirm the lock file at the session path is still the file locked (same file identity: `fstat`/`stat` inode on POSIX, file ID on Windows); if not, release it and start again or exit busy." Add a verification item: an end, or an idle-limit cleanup, followed by a restart while another invocation is opening the lock, must leave one writer. An alternative is a per-ID lock file outside the data directory, but that needs its own deletion rule. | none | none |
| **R14** | RC-B2 (major) | `portability.md:21`: delete "`drizzle-kit check`, or"; state, as `sql.md:19` does, "CI regenerates migrations into a scratch directory and fails on any diff." | none | none |
| R15 | RC-A3 | `releases/1.2.0.0.md:46` (apple-music): add "CI drift check: regenerate migrations and fail on any diff (D3a)." | R14 | none |
| R16 | RC-B3 / RC-A2 | `portability.md:16`: add "A component named under PT-1 at the application's adoption of the release that introduced PT-2 is existing; 'newly named' means named after that adoption." | none | Confirm that D3b intends deferral, as the owner record at requirements :111 indicates. If the owner wants immediate conversion, change `releases/1.2.0.0.md:48` instead. |
| R17 | RC-B4 / RC-01 / RC-A1 | §2.2.1: (a) on resuming an existing directory, apply the idle limit to it before use; (b) read a directory's timestamp before creating any file in it, or never create a lock file while probing; (c) state whether reads count as activity; (d) a same-ID start retries briefly before reporting busy. | R13 (same text) | Optional: whether reads extend the idle limit. |
| R18 | RC-B5 / RC-A4 (V-11) | `rust.md:14`: Miri applies only to pure-Rust `unsafe` code. FFI adapters run their boundary tests under ASan and UBSan, with the C/C++ side built with sanitizers (MU-12). | none | none |
| R19 | V-07 / K-07 residuals | `tools/validate.mjs`: (a) drop the raw `includes("<")` test at :232 and flag only template placeholder tokens, including embedded ones (match the template's `<…>` strings rather than every `<`); (b) check `sourceCommit` against the tag's commit (a `commit` field in `releases/approved.json`, or `git rev-parse <tag>^{commit}`); (c) require an `application`-class binding for `os-app` and `os-tool`. Add a test for each. | none | none |

Still open from earlier rounds; these items are not counted as failures here: R2 (V-02, D6a), R12 (Q-R2), T (the Q-R1 headed-Chrome discard test), P4 (K-19, D5), B9 copy batch (D9), and the D10 pilot statement.

## What is needed

For a bounded pilot:
1. R13, plus a re-check of R13 only: the race test passes and §2.2.1 creates no new conflict.
2. R14 before any pilot application adopts D3a (book-converter, apple-music). Otherwise, D10 must require the regenerate-and-diff check as a pilot control.
3. A D10 statement naming the pilot applications, authority, owner, exit conditions and controls. It excludes or controls: Python `tooling`/`analysis` C extensions (V-02), Windows and Linux `device-durable` (K-19), first-party C/C++ adapters (Q-R2), and browser `state = session` applications unless test T runs first (Q-R1).

For the owner release decision:
- R13–R19, R2 and R12.
- P4 (D5) and test T.
- B9 (D9).
- A criterion re-rating and a final re-check showing no unresolved critical or major finding.
