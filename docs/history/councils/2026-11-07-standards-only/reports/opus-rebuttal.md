# Opus rebuttal — standards-only council, standards-1.0.1.1 (commit 9f00458c)

Scope: the policy text, the standards-owned validator function, and the synthetic fixtures and receipts in the council root (`fixtures/csp/*`, `csp-browser-results.json`, `eslint-mechanism-results.txt`, the parent's current-ESLint receipt as relayed, and `standards-countermodel-results.json`). I made no edits to my first pass and read no other reviewer's raw report or any application material. My only new checks were documentary: the MDN CSP fallback text and the actions/runner-images README. Each claim below gets a disposition, a severity if it survives, the decisive clauses, and the strongest contrary reading.

## Own retractions and corrections

1. **F2 (session cleanup), "critical, confirmed conformant data loss": retracted.** My model applied the per-session lock only to ordinary writes and let the new session's cleanup delete without it. Profiles §2.2 line 34 says "One writer per session, enforced with an exclusive lock". Read naturally, deleting a session's data is a write to that session. A fully conformant cleanup therefore cannot delete a live, locked session. The parent's countermodel receipt now carries the same caveat. What survives is a major ambiguity (see D).
2. **F3 (interrupted migration), "unsafe recipe": downgraded to suspected.** My model used non-idempotent rewrites and did not restore after a kill. Profiles §3.8 requires idempotent writes, and "failure restores the backup" can reasonably be read to include interruption. With both obligations applied, I have no demonstrated loss.
3. **F1, scenario (a), "no named check fails": corrected.** Under the TypeScript binding as literally written, C-2 ("PURE and DATA import only PURE/DATA") would reject a PURE module that imports a PLATFORM-PURE `now()`. The clock-laundering path goes green only after C-2 is changed to allow the C-43 pattern. The real defect is that no single configuration satisfies all of the text (see A).
4. **F6, the baseline §7.1 "unenforceable rules don't belong" tension: retracted.** Once cited sections are treated as incorporated and the core governs conflicts, the core's explicit review-checked modes resolve it.
5. **F5, severity "major": reduced to minor.** Baseline §18.2 and §11 already assign the checks to application CI. The defect is in labeling, not a missing actor.
6. **Omission.** My first pass missed C (the CSP conflict). The parent's matched browser control is decisive, and I adopt it.

## Dispositions A–N

**A — Clock/identifier classification and the import rule (my F1). Uphold, narrowed. Major.**

There are two textual defects, and they pull in opposite directions:

- **Classification.** Profiles §3.6 (Clock row, lines 105/115) and ADR-0002 decision 4 class clock and identifier generation as PLATFORM-PURE. TypeScript C-16 confines `Date` to PLATFORM-PURE. Yet core C-3 forbids reading the clock in pure code, and baseline §1.8 places `randomUUID()` in CONTROLLER only, splitting "by symbol, not by package".
- **Import rule.** TypeScript C-2 forbids PURE→PLATFORM-PURE imports. Baseline §1 line 69 says PLATFORM-PURE is "importable from PURE", and core C-43 requires PURE to call the mandated binding.

The consequences follow directly. Fix the import rule and the Clock row launders ambient time into PURE. Keep C-2 literal and C-43 cannot be met.

- **Strongest contrary reading:** "PLATFORM-PURE binding" means only the deterministic library surface, such as Temporal arithmetic and UUID parsing, while `now()` and generation stay CONTROLLER/AMBIENT by symbol.
- **Classification:** this split is a clarification, but it rewrites the literal ADR-0002 d4 sentence, so the owner must confirm intent.
- **Import rule:** C-2 should admit allowlisted PLATFORM-PURE. That is a clarification.

**B — Mechanism claims for platform effects. Uphold, narrowed. Minor.**

- **The defect.** TypeScript C-3 lists `Math.random` under `no-restricted-globals`, which matches global identifiers, not member access. The parent's runs on ESLint 9.39.5 and on 10.14.0 / Node 24 agree. Restricting `Date` catches `new Date()` (exit 1). The dotted entry misses `Math.random()` (exit 0). A property-aware rule catches it (exit 1). So one listed "tool-checked" identifier is inert.
- **Secondary point.** TypeScript C-4's note that "import rule in C-2 covers the mechanism" overstates things. Direct globals such as `indexedDB` in CONTROLLER/VIEW create no import edge. C-4 is honestly marked review-checked, though, so that is wording, not a false gate.
- **Contrary reading:** C-3 also relies on review. But the row claims tool enforcement for that identifier.
- **Fix:** add `no-restricted-properties` for `Math.random` (clarification).

**C — Exact single-file CSP vs prescribed inlining and Worker defaults. Uphold, narrowed. Major.**

- **The text.** Profiles §3.1 line 76 gives one CSP string. Artifact contract §1 requires every image, font and data asset to be inlined, with `url()` only as `data:`. The §3.6 Jobs default for single-file is a Web Worker, which in one file means a `blob:` or `data:` worker. MDN says `default-src` is "a fallback for all other fetch directives" and that worker-src falls back through child-src.
- **The evidence.** The parent ran Chrome 156 on file:// with the exact policy. The `data:` image was blocked, the `blob:` worker raised an error, and `fetch(data:)` was blocked. In a matched control that changed only the CSP (adding `img-src data:` and `worker-src blob:`), the image loaded and the worker ran, while `fetch(data:)` stayed blocked.
- **What this does not show.** It isolates the CSP and is not full artifact conformance. Fonts, Firefox and Safari are NE. Single-file apps with no raster images, fonts or Jobs (for example, inline SVG only) remain buildable, so I do not claim the profile is unusable.
- **Strongest contrary reading:** the string is a minimum, and extra directives are allowed. The phrase "the Content-Security-Policy meta tag `…`" reads as exact, and adding `img-src data:` is not purely additive, because it replaces `'self'` for images.
- **Fix:** an owner decision. Declare the string as required directives plus an enumerated allowance (`img-src data:`, `font-src data:`, `worker-src blob:`), with `connect-src 'none'` fixed.

**D — New-session cleanup vs a live session (my F2). Narrow: critical → major ambiguity. Confirmed ambiguity; data loss suspected, not proven conformant.**

- **The conflict.** §2.2 line 33 says a new session "deletes all other sessions' data", unconditionally. Line 34 locks each session's writes. If deletion requires the target's lock, a conformant implementer must either wait (the new tab blocks while another is open) or skip (contrary to "all"). The text chooses neither and sets no bounded wait.
- **A second gap, from the text alone.** §2.2 says process death on suspend-killing platforms does not end a session; only the end action or the idle limit does. Process death releases the lock, though. A lock-respecting cleanup can therefore delete a session the policy still treats as live. The cleanup criterion is not tied to the defined end conditions. I make no claim about how real iOS or shell behavior plays out; that is NE.
- **Verification gap.** The verification list (line 38) has "duplicate tab", but not "open a new tab while another session is live".
- **Contrary reading:** "one writer" governs only a session's own writes. Under that reading, my original data loss is conformant, which strengthens rather than weakens the finding.
- **Fix:** delete another session's data only when that session has ended under the §2.2 end conditions and its lock is acquirable. Add the new-tab case to the procedure. This is a clarification.

**E — Interrupted migration or restore (my F3). Narrow to suspected. Minor.**

- **Why it is no longer a confirmed defect.** Under §3.8 idempotence, plus a reading in which interruption counts as failure, a relaunch completes correctly.
- **Residual weakness.** A relaunch re-backs up the half-migrated state, so the good backup can be overwritten. The §2.4 verification list (update, OS restart, backup-and-restore) has no interruption case.
- **Contrary reading:** algorithm design is app-owned. I agree, and I recommend only an acceptance test (kill during migrate and during restore; data must be intact and the backup still valid) as an owner decision, not a prescribed marker scheme.

**F — Tooling vs domain-calculation boundary (my F7). Uphold as ambiguity, narrowed. Major, medium confidence.**

My first pass already cited the baseline §1.6 definition, so I retract nothing about "undefined". The trigger (core line 190) applies to tooling and analysis code. Three cases separate the issue:

- **Build-time derivation.** Unit factors are derived into validated DATA with provenance (C-14/C-30), and the app never recomputes them. This is literally arithmetic on domain values, yet plausibly the intended use of the tooling class.
- **Duplicated formula.** The same formula is computed both in the generator and at runtime. This violates C-5 duplication under any reading.
- **Unshipped notebook.** A notebook computes statistics for a report. The analysis class's declared purpose is statistical computation, so the trigger literally forbids the class doing its job.

- **Contrary reading:** the trigger means application domain logic only. That is plausible, but the text does not say so.
- **Fix:** say that the trigger applies to logic the application also executes or depends on at runtime, and that build-time derivation into validated DATA is permitted. This is a clarification.

**G — Baseline incorporation (my F6). Narrow. Minor.**

I accept that cited sections are incorporated, that the core prevails on conflict, and that manual review is a valid mode. Two specific gaps remain:

- **C-27 (line 121).** The heading says "an expiry", but the body says "review date", while baseline §11 says CI fails at expiry. Whether expiry gates CI is therefore unclear.
- **C-7 (line 29).** It cites baseline §2 with a four-class taxonomy (UI-transient, session, durable, derived), but baseline §2 defines five classes, each with "exactly one legal home". The mapping is unstated.

Fix: one incorporation sentence, consistent C-27 wording, and a C-7 mapping (clarification).

**H — Ambiguous validator actor (my F5). Narrow. Minor.**

- **Retracted.** I no longer call the actor missing. Baseline §18.2 and §11 put the C-25 and C-27 checks in application CI.
- **What remains.** The label "validator" (C-25/C-27 and the TypeScript and Rust rows) collides with the hub validator. Three register names coexist: `EXCEPTIONS.md`, `.architecture-exceptions.json` and header comments.
- **Separate gap.** The parent's receipt confirms that with `scope: []`, the reserved `mode: "static"` is accepted, whereas a language scope rejects it. `validateLocalization` skips the mode check when there is no scope. That is a small gap in the hub's own declared "allowed values" check.
- **Contrary reading:** with no scope, mode is meaningless. But a reserved value still "may not be declared".
- **Fix:** relabel the actor, pick one register name, and check mode unconditionally (clarification). Do not widen the hub's role.

**I — Cross-dimension compatibility. Narrow; reject the blanket claim. Minor.**

Applying all clauses:

- `single-file` with `store: sql+json` is provably unsatisfiable: §3.1 forbids an embedded engine and no network is allowed.
- `single-file` with `browser-local` explicitly requires an exception.
- `single-file` with `network: optional-refresh` is satisfiable by never refreshing.
- `required` with no network APIs is a false declaration, which C-29 review catches. It is not a contradiction in the standards.
- `hosted-durable` with `identity: none` is satisfiable with public data.

The rules resolve each case, and the hub accepting these tuples matches its declared presence-and-allowed-values scope. Fix: an optional compatibility note.

**J — Defaults vs budgets and exceptions (my F4). Narrow: contradiction → owner tradeoff with two minor textual defects.**

- **What I retract.** ADR-0002 decision 3 deliberately chose a dated provisional exception for forward-only device-durable migration. §18.3 governs mandated bindings, and PGlite is a substitutable default, so I retract "contradiction".
- **Recurring burden (owner decision).** Any browser `sql+json` engine is multi-megabyte (an accepted cost in ADR-0002) against C-24's 5 kB/20 kB. Every such adopter therefore carries an expiring C-24 exception for a hub choice. A standing precedence statement, or a waiver class, needs owner intent.
- **Textual defect 1.** The §2.4 exception is taken from "rollback blocks per the baseline" (§2.5 line 58), a hosted-durable rule that does not bind device-durable.
- **Textual defect 2.** The baseline text cited for rollback blocks does not contain them; the hosted snapshot says only "documented rollback path".

**K — Stub promotion. Uphold, narrowed. Minor.**

Most stubs say they become "proposed" on first adoption, and the SQL stub on first adoption of a store other than `none`. ADR-0003 says they become "normative" on first adoption. Under either wording, an external event could change what a pinned tag means without a new release.

- **Contrary reading:** "proposed" still needs a tagged release to become normative.
- **Fix:** promotion happens only in a tagged release. Until then, a stub pinned by an adopter is non-normative guidance and the class minimums govern. This is a clarification by precedence over ADR-0003's wording, with owner confirmation.

**L — RLS verification. Uphold as an omitted shared minimum. Minor.**

§2.5 mandates RLS, and the hosted snapshot's intent is "a user can only see their own rows". A permissive `USING (true)` policy does not satisfy that intent. §5 lists no RLS acceptance test, though, only app-layer scoping-invariant tests.

- **Contrary reading:** the app-layer invariant plus a separate service role already gives defense in depth.
- **Fix:** add a hostile cross-user read/write test under the request role (an owner decision on the shared minimum).

**M — Artifact verifier coverage. Narrow. Minor.**

- **CSP is covered.** Artifact §6 assigns §§1–3 to the verifier, so CSP presence (§2) is covered. The six numbered §3 assertions are misleadingly incomplete.
- **Storage is not.** The profile §3.1 storage and network-API prohibitions have no named verification mode. `connect-src 'none'` constrains runtime network but not `localStorage`.
- **Fix:** list them (clarification).

**N — Runner pin guarantee. Uphold, documentary only. Minor.**

C-19 says pinning "a named version" ensures "a runner change cannot fail or alter the gate without a reviewed commit". The [runner-images README](https://github.com/actions/runner-images) states that "Images are updated on a weekly cadence" and that for some tools it installs "the latest at the time of the deployment".

- **Contrary reading:** the gate's own tools are pinned elsewhere. That is not stated.
- **Fix:** narrow the rationale to OS-version stability. This is a wording clarification with no new infrastructure mandate.

## Revised standards-only verdict

**No confirmed critical defect remains** after my F2 retraction. Majors remain:

- A: import rule and classification
- C: CSP vs inlining and Workers
- D: session cleanup ambiguity
- F: tooling trigger

The session-scoped and single-file profiles cannot be implemented unambiguously as written. **Verdict: revise the standards before any application audit.** I do not recommend inspecting or fixing applications now.

**Clarification batch (no change of intent):**

- A: C-2 import rule
- B: property rule
- D: cleanup criterion and new-tab verification
- F: trigger scope
- G: incorporation sentence, C-27 wording, C-7 mapping
- H: actor label, register name, unconditional mode check
- I: compatibility note
- J: two textual defects
- M: verifier list
- N: rationale wording

**Owner decisions (not confirmed defects):**

- A: Clock/UUID symbol split vs ADR-0002 d4
- C: CSP minimum vs exact
- J: standing waiver or precedence for engine size and the device-durable migration exception
- K: promotion gate
- E and L: shared acceptance tests

**Rechecks after the revision, against the revised text only:**

- the session countermodel, with locks on all writes and the end-condition criterion
- the CSP matched control, adding fonts and a second engine where available
- the ESLint mechanism probe
- validator fixtures for reserved mode and an unconditional mode check
- a synthetic migrate/restore kill test

After that, a bounded pilot can be reconsidered.

**Strongest case against this verdict:** every surviving major has a reasonable conformant reading, and an owner could resolve them in one short editorial release. On that view, "revise first" overstates things, and a pilot with documented readings would surface the same issues more cheaply. I reject this mainly because of C. The exact CSP is mechanically confirmed to block assets and defaults that the same standards prescribe, so a pilot would generate exceptions against a hub contradiction rather than test the standards.
