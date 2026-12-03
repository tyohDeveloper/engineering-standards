# Standards-only council cross-examination

All three first passes are frozen. This packet anonymizes and groups claims; it does not endorse them. Keep the owner’s standards-only scope: no application repositories, actual adoption records, or implementation audits.

## Required response

Do not edit your first pass. Write a separate assigned rebuttal of roughly 1,200–2,000 words. For every claim A–N give: uphold, narrow/downgrade, reject, or unresolved; severity if retained; decisive clauses/evidence; and the strongest contrary reading.

Identify retractions or corrections to your own first pass explicitly. Do not defend a claim because you originally made it or because several reviewers agree. For models of algorithms, ask whether the failing model satisfies every applicable obligation, not merely one sentence.

Do not launch a new broad investigation. Inspect the clauses and supplied synthetic evidence, execute only a small decisive standalone check if needed, then freeze your rebuttal and give a revised standards-only verdict. No application work or policy edits.

## Claims to challenge

### A. Deterministic versus ambient facilities and import permissions

Profiles §3.6 and ADR-0002 decision 4 classify clock/identifier generation as PLATFORM-PURE; TS C-16 confines `Date` to PLATFORM-PURE. TS C-2 says PURE/DATA import only PURE/DATA, while baseline §1.8 permits allowlisted PLATFORM-PURE symbols and C-43 permits PURE formatting through a mandated binding.

Counterreading: the baseline already says to split by symbol, not package, so ambient `now()`/entropy could never validly be allowlisted. Separate an actual contradictory import rule from a model that simply misclassifies an ambient operation. Does clarification suffice, or does policy change?

### B. Prescribed property/global and port enforcement

TS C-3 lists `Math.random` under `no-restricted-globals`, scoped to PURE/DATA. C-4 says import rules cover the port mechanism, but direct browser-global access has no import edge.

Parent standalone evidence: `eslint-mechanism-results.txt` uses ESLint 9.39.5 only, not an application configuration. A Date restriction fails its control, dotted `Math.random` passes, and `no-restricted-properties` catches the property access. The tested ESLint version is not a dependency recommendation.

Counterreading: C-4 is explicitly review-checked; C-3 protects purity rather than all effects; C-19 need not require every rule to apply to every layer. Which specific enforcement claim is false, versus merely needing an implementation?

Primary mechanism documentation: https://eslint.org/docs/latest/rules/no-restricted-globals

### C. Mandatory CSP versus inlined resources and Jobs

A synthetic file:// browser probe reported that the exact profiles §3.1 CSP blocks a data: image and a blob: worker; a control with explicit `img-src data:` and `worker-src blob:` succeeds. Artifact §1 permits/requires inlining, and profiles §3.6 defaults Jobs to Web Worker.

Counterreading: assets and Jobs are optional; §3.1’s CSP may be a minimum rather than a byte-exact prohibition of extra directives. The fixture isolates CSP and is not a full polyglot artifact. Determine the supported finding without claiming that no single-file app can function. Font behavior has not been executed.

Original synthetic pages are available in `fixtures/csp/`; the parent may add a matched-control receipt. Do not inspect any other old scratch content.

### D. Session cleanup, all-write locking, and explicit end conditions

Profiles §2.2 says a new identifier causes deletion of “all other sessions’ data,” and separately gives a per-session exclusive writer lock and explicit end conditions.

Counterreading to test seriously: if “one writer per session” covers deletion/garbage collection as well as ordinary edits, a new session cannot delete a live session whose lock is held. A model that deletes anyway may violate that obligation. Conversely, the text does not explicitly assign cleanup cross-session lock ownership or bound a new session’s wait.

Is there a proven fully conformant data-loss path, an inconsistent/underspecified concurrency recipe, or merely a poor implementation? Do not assert real iOS behavior without evidence. Lack of a lock after a process dies is not itself proof that the session expired.

### E. Interrupted device migration

A model of §2.4 overwrites a good backup with half-migrated state on relaunch after a kill. A marker-aware version recovers.

Counterreading: §2.4 already requires restoring on failure; §3.8 requires idempotent writes; class verification includes update and restart. The failing model uses non-idempotent rewrites and intentionally does not restore after interruption. Missing implementation details are not automatically standards defects. Is a new failure-mode acceptance test warranted, or a new prescribed algorithm? Distinguish suspected from confirmed.

### F. Tooling/analysis boundary

The class trigger prohibits domain calculation outside application bindings without exception; tooling explicitly includes data preparation and analysis includes statistical computation.

Counterreading: baseline §1.6 DOES define computation, including domain-table lookup and structural transforms. Do not retain the blanket claim “undefined” without acknowledging that definition. The remaining question is its applicability to build-time DATA derivation, duplicated runtime formulas, and genuinely non-shipped analysis. Give distinguishing synthetic cases.

### G. Incorporation of the predecessor baseline

The core governs from 1.0.0.0 but delegates counting/allowances and cites §§8 and 11. Are references incorporation by reference or merely provenance? Which specific obligations remain materially uncertain?

Counterreading: cited sections are incorporated, the core governs conflicts, historical/app-specific mappings are excluded. Manual review can count as enforcement; it is not automatically inconsistent with baseline §7.1. State the minimum necessary clarification rather than demanding full restatement.

### H. Validator actor, artifacts, and limited scope

C-25/C-27 and the TS binding name “validator,” a missing adoption-record `mandatedBindings` field, and inconsistent exceptions-register names.

Counterreading: baseline §§18.2 and 11 already require application-owned CI checks; the hub honestly promises structural checks only. Fake pins, nonexistent exception files, and all-manual declarations passing the hub do not establish failure of application checks. Resolve the actor/path/schema ambiguity without silently widening hub responsibilities.

A separate claimed absence of C-36 declaration checking must be checked against `validateLocalization` lines 99–101, which DO require domains/locales for language scope. A direct parent function probe shows a narrower issue: `scope: []` accepts reserved `mode: static`, while language scope rejects it (`standards-countermodel-results.json`).

### I. Cross-dimension applicability

The dimensions’ values are listed independently, and the hub deliberately checks values rather than implementation compatibility.

Counterreading: `optional-refresh` permits zero refreshes; `state: none` allows bundled read-only data; identity-free hosted data might be public, non-user-owned data. Do not invent restrictions merely from named shorthand profiles. The rubric explicitly permits unsupported combinations. Is the missing general support/compatibility rule an actual standards ambiguity, and which incompatible tuple can be proven under all clauses?

### J. Defaults, budgets, and exceptions

PGlite’s acknowledged large default cost versus C-24, and device-durable’s profile-defined migration variant requiring an expiring exception, have been called contradictions.

Counterreading: C-27/§11 provides an exception path. A standing library mandate and a waiver of a separate size ceiling are different obligations; §18.3 does not automatically exempt the library from all other rules. ADR-0002 explicitly chooses a dated provisional migration exception. Is this an owner tradeoff, a lifecycle ambiguity, a burden, or an impossible requirement? Do not call all strict choices defects.

### K. Stub promotion and immutable releases

Stubs say non-normative/proposed on first adoption; ADR-0003 says normative when adopted; the general release process requires owner approval and a tagged release.

Counterreading: class minimums already govern, and first adoption is intended to drive completion. Identify whether the missing promotion gate can change a pinned release’s meaning, and propose a narrow release-before-or-with-adoption rule if needed. No actual adopter may be inspected.

### L. RLS verification

Hosted RLS is mandatory, but no explicit hostile cross-user verification procedure is stated in profiles §2.5/§5.

Counterreading: §3.3 requires app scoping and the imported hosted policy says database policies enforce own-row access; `USING(true)` may already violate the security requirement. The generic adoption process requires check mappings. Distinguish an omitted shared minimum acceptance test from a claim that permissive RLS fully complies.

### M. Artifact verifier coverage

The six assertions omit CSP presence/storage/network APIs as explicit items.

Counterreading: artifact §2 explicitly requires CSP and §6 says the verifier covers §§1–3; profiles §3.1 also supplies restrictions. No standards-owned application artifact checker exists by design. Do not turn a partial hypothetical checker into a standards defect. Is the numbered list misleadingly incomplete, or is a requirement actually absent? CSP does not by itself enforce storage prohibition or every navigation channel.

### N. Named runner version versus reproducibility guarantee

C-19 says a named image prevents runner changes altering/failing the gate without a reviewed commit; TS C-19 gives `ubuntu-24.04` as an example. GitHub documents weekly updates to hosted image tools.

Primary evidence:
- https://github.com/actions/runner-images
- https://docs.github.com/en/actions/concepts/runners/github-hosted-runners

Counterreading: OS-version pinning usefully prevents `latest` changing major OS families; it was never intended as full hermeticity. Does the guarantee need narrowing rather than a new infrastructure mandate? Mark documentary reasoning separately from an executed CI experiment.

## Revised verdict

The owner is deliberately resolving standards gaps BEFORE any application audit. Recommend the standards revisions and rechecks needed for that sequence; do not recommend inspecting or fixing applications now. Preserve proposals requiring owner intent as decisions rather than confirmed defects.
