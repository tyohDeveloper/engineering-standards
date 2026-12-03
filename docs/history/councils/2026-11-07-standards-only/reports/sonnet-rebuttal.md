# Sonnet Rebuttal (Standards-Only)

Baseline: `standards-1.0.1.1`, commit `9f00458c2f11e8e057dc987b926b4cf1ec4db43e`. First pass (`sonnet-first-pass.md`) is untouched. I read only the cross-examination packet, the parent fixtures/receipts, and policy files. Tests ran in `/tmp/sonnet-scratch` (CSP, as before) and `/tmp/sonnet-scratch/r2` (session check). I used no application material and made no edits.

## Corrections to my own first pass

1. C-36: I said nothing checks it. Wrong. `validateLocalization` requires `domains` and `locales` when scope includes `language`. Retracted.
2. F2: I treated "the hub accepted fake pins, missing exceptions files and all-manual checks" as a hub failure. The hub promises structural checks only, so those are not defects. Retracted. What survives is a naming and actor ambiguity (H).
3. F3: "domain calculation is undefined" was too strong. Baseline §1.6 defines computation (arithmetic on domain values, string composition driven by domain rules, table lookup/classification, structural transforms). The surviving point is applicability to non-application classes (F).
4. F4: I said a permissive RLS policy would satisfy the text. The imported hosted-postgres snapshot says policies "enforce 'a user can only see their own rows' at the database layer", so `USING (true)` arguably violates it. Retracted. The gap is the missing shared verification (L).
5. F5: "destroys live sessions" and the iOS process-death claim are not established as conformant data-loss paths. Retracted. I kept a narrower ambiguity (D).
6. Scenario 9: I rated interrupted device migration as covered by "failure restores the backup". That left out process death. Corrected in E.
7. F6: I called the migration variant a contradiction. ADR-0002 deliberately chose a dated provisional exception, so it is an owner tradeoff. Withdrawn as a defect (J).

## Responses A–N

### A. PURE importing PLATFORM-PURE vs ambient (TS C-2 vs C-16/C-43) — narrow, minor clarification

- I did not raise this in the first pass.
- Clauses: baseline §1.8: "PLATFORM-PURE symbols are enumerated on a checked-in allowlist and importable from PURE". TS C-2: "PURE and DATA import only PURE/DATA".
- The genuine point: TS C-2 omits the allowlisted PLATFORM-PURE case that baseline §1.8 permits. C-43 and C-16 presuppose that case. A binding may tighten, but this tightening makes an existing role unreachable from PURE.
- The profiles §3.6 row "Clock, identifiers → PLATFORM-PURE" is a second ambiguity. Generation of time or UUIDs is ambient by baseline §1.8. The row has to mean parse/format symbols only.
- A model that allowlists ambient `now()` or entropy is misclassifying, not exposing a contradiction. I do not support it as a defect.
- Contrary reading: C-2 governs project modules, and a third-party library satisfies C-43 without any module import. That reading is plausible but not stated.
- Fix: clarification only. TS C-2 should say "PURE/DATA/allowlisted PLATFORM-PURE", and the clock/identifier row should be split by symbol. No policy change.

### B. TS C-3 `Math.random` under `no-restricted-globals` — uphold, narrowed, minor/moderate, clarification

- Not in my first pass. The parent's ESLint 9.39.5 receipt (`eslint-mechanism-results.txt`) shows dotted `Math.random` passing `no-restricted-globals`, and the parent's later ESLint 10.14.0 / Node 24 receipt (`eslint-current-mechanism-results.txt`) shows the same result, with a property-aware rule catching it.
- The [ESLint rule page](https://eslint.org/docs/latest/rules/no-restricted-globals) says the rule matches "global variable names". It does not match a property access. It can reach `window.x`/`globalThis.x` only with `checkGlobalObject`, and that option is off by default.
- So that one token in the TS C-3 mechanism list claims enforcement the named rule cannot give. The other listed names (`Date`, `fetch`, `localStorage`, `crypto`, `performance`) are true globals.
- Reject the C-4 part. C-4 is review-checked, and that label is honest.
- Contrary reading: C-3 is "tool plus review", so the gap is covered. Even so, a rule name that cannot do what it is cited for is a verifiable error.
- Fix: cite `no-restricted-properties` for `Math.random`. This is a mechanism correction, not a policy change.

### C. CSP vs `data:`/`blob:` — uphold, narrowed

- **Evidence.** I ran the exact policy in Chrome for Testing 147 and the parent ran Chrome 156. Both agree: the data image was blocked, the blob worker errored, and `fetch(data:)` stayed blocked.
- **Matched control.** The fixtures differ only by adding `img-src data:; worker-src blob:`. The image loaded and the worker ran. I re-ran both fixtures just now with the same result.
- **Provenance check.** `fixtures/csp/exact-policy.html` has the same sha256 as my original page (`81dd06b9…437ed1`).
- **Narrowed claim.** The standards permit, and in one case default, data-URI assets and a blob Web Worker. The Jobs port default for single-file is a Web Worker. The literal policy blocks both. I do not claim single-file apps cannot work. An app without images, fonts or workers is unaffected.
- **Unexecuted.** Fonts (only the MDN default-src fallback applies), Firefox, Safari. The `fetch(data:)` block comes from `connect-src 'none'` and is not a defect.
- **Contrary reading.** The CSP is a minimum, and apps may add narrower directives. The text does not say so.
- **Severity.** It is a major contradiction if the owner intends a byte-exact CSP. It is a minor clarification if the CSP is a minimum with permitted additions.
- **Decision for the owner:** exact string, or minimum plus an enumerated allowed-additions list.
- Chrome invocation is at the end.

### D. Session cleanup — narrow, minor/moderate underspecification

- **The fixture.** `session-model.mjs` has a fresh tab deleting a live tab's data. That model ignores §2.2's "One writer per session, enforced with an exclusive lock", so it is not alone conformant. The parent's receipt now says the same.
- **My decisive check** (`r2/sess2.mjs`). A cleanup that tests the lock keeps live A's data. If A's tab is discarded or crashed, the lock is released but the session is neither closed nor expired, and A's id can be restored via sessionStorage. A new tab's cleanup then deletes A's data. The rule says "deletes all other sessions' data" and does not consult an idle limit or an end action.
- **What survives.** The text does not say that cleanup must respect the lock, who owns it, or that "lock-free" is not "ended". This is a clarification, not a confirmed loss path.
- **Unresolved.** The iOS process-death claim is untested. I have no evidence beyond MDN's [sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage) description that a new tab starts a new session.
- **Fix:** delete only sessions that are expired or ended, while testing the lock.

### E. Interrupted device migration — narrow, minor, suspected omission

- **Result.** In `migration-model.mjs`, the literal variant killed at blob2 re-backs-up half-migrated state on relaunch and double-migrates (`v2:v2:v1-user-data-0`). The guarded variant, with a marker that restores the backup, is correct.
- **Counter.** §2.4 says "failure restores the backup" and §3.8 requires idempotent writes. The literal model violates both if kill counts as failure, so it does not prove a defect.
- **Residual.** "Failure" is not defined to include abrupt termination, and the release verification has no kill-mid-migration case.
- **Fix.** One sentence ("failure includes interruption") and one acceptance-test line. I prescribe no algorithm. This is a clarification.

### F. Tooling/analysis boundary — narrow, moderate (was major)

- **Applicability gap.** Baseline §1.6 defines computation for layer duplication. Read literally for analysis code, it makes the analysis class self-contradictory, because analysis is arithmetic on domain values. The class-trigger text "Domain calculation found outside `application` is a violation remedied by porting, not by exception" therefore lacks an applicability rule.
- **Distinguishing synthetic cases.**
  - Build-time table derivation by tooling: arguably a violation.
  - Locale pruning in a build step: a "structural transform" on domain data.
  - Statistics in a never-shipped notebook: pure analysis.
  - Runtime formulas duplicated in tooling: the real target.
- **Minimum clarification.** Say the trigger applies to calculation whose result a shipped runtime recomputes or presents.
- **Decision for the owner.** Whether build-time DATA derivation is permitted. I do not claim it is a defect.
- **Group-level mismatches kept as minor drafting items.**
  - Analysis is "not applicable" for C-3, yet C-23 is mandatory and checked via C-3.
  - Platform-shell C-8 has no STATE role.
  - The schema row cites "C-25 (dialect subset)".
  - ADR-0003 vs the core table.

### G. Incorporation of the predecessor baseline — narrow, minor clarification

- The core cites "baseline §3.1/§3.3/§8/§11/§18" and governs from 1.0.0.0. I read those as incorporated by reference. The two baseline copies agree on §3 (diffed).
- Manual review as enforcement does not conflict with §7.1 per se, since the core governs conflicts.
- Clause drift remains. C-6 scope (baseline 3.2 says PURE). C-27 says "review date" and EXCEPTIONS.md, while baseline §11 says "expiry" and inline plus `.architecture-exceptions.json`.
- Fix: one sentence that cited baseline sections are incorporated, which snapshot is meant, and that the core wins on conflict. Add the register's file name.

### H. Validator actor, artifacts and scope — narrow F2, minor/moderate (was major)

- **Retained.** C-25's "validator against the adoption record" names an actor, and TS binding text names a `mandatedBindings` field. Neither the template nor the validator has that field. The exceptions file is named three ways: `EXCEPTIONS.md`, `.architecture-exceptions.json` and `exceptionsDocument`.
- **Hub scope.** The hub honestly checks structure only, so I make no scope-widening request. The hub's fixtures A–E showed only that limit.
- **Parent probe, confirmed by code.** In `validateLocalization`, the scope, mode and `mode !== "static"` checks sit inside `if (!none)`. `scope: []` with `mode: "static"` (or any mode) is accepted. profiles §1 says reserved values may not be declared. This is a small hub-owned gap against its own "allowed values" check, not a standards-semantics defect.
- Fix: name the actor and file, add or drop the field, and move the mode check outside the branch.

### I. Cross-dimension applicability — reject as a general defect, narrow to one minor ambiguity

- I did not raise this. The dimensions are listed independently, and `optional-refresh`, `state: none` with bundled data, and public data are legitimate. The validator checks values only, by design.
- One provable incompatibility exists. Single-file forbids an embedded database engine (profiles §3.1) and network APIs. A single-file profile with SQL store or network above `none` therefore cannot be satisfied without an exception. My own fixture C passed the hub with such a tuple.
- Contrary reading: the standards already say some combinations "require an exception". Nothing says the rest are unsupported.
- Fix: one sentence that tuples unsatisfiable under §3 are unsupported or need an exception. Do not enumerate new restrictions.

### J. Defaults, budgets, exceptions — narrow, moderate (was major)

- A standing library mandate and a C-24 waiver are separate obligations, and an exception path exists. So there is no impossible requirement.
- Retained. The platform-model-remote snapshot says mandated packages need "an explicit precedence clause against the ≤5 kB gzip / ≤20 kB cumulative runtime budget". No hub normative text contains "precedence". Core C-24 also omits baseline §9.2's exception sentence.
- The lifecycle is ambiguous: standing mandate or expiring exception.
- Decision for the owner on the device-durable migration variant: confirm the dated exception after its 2027-04-30 review, or make it a standing variant.

### K. Stub promotion vs immutable releases — unresolved, minor

- I did not raise this. ADR-0003 d5 says stubs become normative on first adoption, while the release process requires owner approval and a tag. Class minimums govern in the meantime.
- Contrary reading: a pinned adopter keeps the stub text of its pin, and the validator accepts stub languages.
- Fix: "promotion happens only by release". I make no claim about any actual adopter.

### L. RLS verification — uphold, narrowed to moderate

- Retraction of the "permissive RLS complies" point is above.
- What survives: profiles §2 intro says "Each class states a guarantee and how it is verified." §2.3, §2.5 and §2.6 have no Verification line. Artifact §5 has no RLS check.
- Contrary reading: RLS is covered by a review-checked row. That is plausible, but the intro sentence is then inaccurate.
- Fix: either one shared acceptance line (a cross-user read/write denied) or change the intro to say verification is review-checked.

### M. Artifact verifier coverage — narrow, minor/moderate

- Artifact §2 requires the CSP, and §6 maps §§1–3 to a verifier. The requirement exists.
- The defect is a list headed "Verification assertions (build fails on any)" that omits CSP presence and the storage/network API checks. Assertion 3 overclaims on "fetch target" for a static check. The CSP does not enforce the storage prohibition or every navigation channel.
- No standards-owned checker exists, by design.
- Fix: say whether the list is exhaustive, and fix assertion 3's wording.

### N. Runner pinning vs reproducibility — uphold narrowly, minor (documentary only)

- C-19 says the pin means "a runner change cannot fail or alter the gate without a reviewed commit".
- I ran no CI experiment. From GitHub's public documentation on [hosted runners](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners) and the [runner-images](https://github.com/actions/runner-images) repository, I take it that image tooling changes without a commit in the adopter's repository. I did not fetch those pages in this round, so this is unverified here.
- Fix: narrow the claim to "prevents an OS-family change". No hermeticity mandate.

## Revised standards-only verdict

- No 0 ratings and no confirmed critical defect. My first-pass ratings stand, except that R-G stays low-confidence.
- **Evidence-backed:**
  - The CSP/inlining conflict (C). It is major only if the CSP is byte-exact.
  - The TS C-3 `Math.random` mechanism error (B).
  - The validator actor/field/name ambiguity and the mode-under-`none` hole (H).
  - The RLS verification gap (L).
  - The C-24 precedence omission (J).
- **Suspected, needing clarification or tests:** session cleanup (D), interrupted migration (E), the tooling/analysis applicability rule (F), unsatisfiable tuples (I), the runner wording (N), stub promotion (K).
- **Decisions for the owner:**
  - CSP exact vs minimum.
  - Build-time DATA derivation.
  - RLS test vs review mode.
  - Standing vs expiring status for budget-breaching mandated defaults and the migration variant.
  - The stub promotion gate.
- **Recommended revision batch, before any application audit.** Tighten the wording above. Add a rule-to-checker table. Add a kill-mid-migration and a lock/ended session case to the acceptance lists.
- **Rechecks.** Rerun the CSP matched controls on at least one more engine and with fonts. Rerun the session and migration models against revised text. Run an ESLint property-rule control. Run the hub validator on `scope: []` with `mode: "static"`.
- No application inspection or fix is recommended until those revisions land.

## Chrome invocation (for matched controls)

- Binary: `/home/user/.cache/ms-playwright/chromium-1217/chrome-linux64/chrome` (Google Chrome for Testing 147.0.7727.15).
- Command:

```
CH=/home/user/.cache/ms-playwright/chromium-1217/chrome-linux64/chrome
timeout 60 $CH --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --dump-dom file:///<abs-path>/fixtures/csp/exact-policy.html 2>/dev/null | grep -o '<pre[^>]*>[^<]*'
```

- Replace `exact-policy.html` with `matched-control.html` for the control. The page writes JSON into `<pre id="out">` after 1500 ms.
- Exact-policy result, rerun just now:
  - `{"fetchData":"blocked","viol_worker-src_blob":1,"blobWorker":"error","viol_connect-src_data":1,"viol_img-src_data":1,"dataImg":"blocked"}`
- Matched-control result, rerun just now:
  - `{"fetchData":"blocked","viol_connect-src_data":1,"dataImg":"loaded","blobWorker":"ran"}`
- My original control (`ctrl.html`) had no `fetch(data:)` probe, so the parent's matched control is the better one.
- Caveats: Chromium only, `file://` only, no fonts. One early headless run hung on the exact-policy page and needed a re-run.
