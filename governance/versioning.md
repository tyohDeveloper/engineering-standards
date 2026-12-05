# Version Meaning

## Separate tracks

| Track | Initial state |
|---|---|
| Hub scaffold | `0.1.0.0`: initial organization/provenance/validation checkpoint. |
| Hub policy | `1.9.4.0`: new rule C-52, memoization needs measured benefit, with its TypeScript and Python binding rows (#268). Third-component change. |
| Hub policy | `1.9.3.0`: TypeScript C-3 flags `memoize` reached as a member (lodash default import); the SQL fixture tests the C-19 replay on a previous-release snapshot (#264). Third-component change. |
| Hub policy | `1.9.2.0`: the Pure function term separates "identical" from "the same" (#254, #258); developer wording only. Third-component change. |
| Hub policy | `1.9.1.0`: the KR-8/KR-9 cycle check (`tools/kr/cycles.mjs`) and the KR-12 one-level-label check (`tools/kr/labels.mjs`), reading a tracker-neutral JSON file written by `tools/kr/export-github.mjs`; the model council rubric revised (RB-1 to RB-5) and adopted as non-normative guidance (#248). Third-component change. |
| Hub policy | `1.9.0.0`: the hub ships its first tool beyond the validator, `tools/kr/links.mjs` (KR-4, KR-5); `sync-ports.json` as the one synchronous-port list; TypeScript explicit-allocation lint; hub text exempt from KR-5 (#239). Second-component change. |
| Hub policy | `1.8.8.0`: the Pure function term restated around developer responsibility, with the signs of impurity (#229); Swift Purpose wording (#91). Third-component change. |
| Hub policy | `1.8.7.0`: review-checked gaps become tool-checked (#221): TypeScript C-3 `process` and Node I/O modules (`c3-config.mjs`), TypeScript C-51 `require()`, literal dynamic imports and synchronous XHR, Python `functools` memoizers; BL-7 build check covers imported libraries. Third-component change. |
| Hub policy | `1.8.6.0`: system-environment gaps (#113): logging from the environment, `Store` access order, datastore order, environment mandates as BL-7 bindings with `provided` targets, Linux for backends, JSON default (C-14), links by UUID or semantic symbol (C-16), C-19g helper-tool languages (#208). Third-component change. |
| Hub policy | `1.8.5.0`: the coding core defines a pure function (no internal state, no input changes, transitive; memoization needs a C-27 exception); C-3 requires it; TypeScript and Python type mappings, `pure:` marker and cheap checks (#203). Third-component change. |
| Hub policy | `1.8.4.0`: TypeScript C-3 cryptography tool-checked in PURE and DATA (only hashing, HMAC and `timingSafeEqual` from `node:crypto`; cipher and signing packages banned), with fixtures in the `typescript-rules` CI job; the Rust draft binding proposes clippy and cargo-deny checks. Third-component change. |
| Hub policy | `1.8.3.0`: TypeScript C-51 tool-checked, with profile defaults, three override levels and a `typescript-rules` CI job (#188); encryption, decryption, signing and verification are I/O, and only hashes with an accumulator are pure. Third-component change. |
| Hub policy | `1.8.2.0`: core rule C-51, data I/O asynchronous where the platform offers it, with binding modes and an architecture-template slot (#115). Third-component change. |
| Hub policy | `1.8.1.0`: one I/O definition in the coding core (hashing over bytes passed in is pure; randomness, keys, nonces and stored-secret reads are I/O), referred to by C-3, C-4 and C-23 and followed by the Python binding (#114). Third-component change. |
| Hub policy | `1.8.0.0`: Python binding class `tooling` and SQL binding class `schema` promoted to normative, with rule matrices, gate commands and hub fixtures (`tests/python-rules/`, `tests/sql-rules/`) in CI; binding promotion opened by the owner and tested on hub fixtures, not applications (#63). Second-component change. |
| Hub policy | `1.7.0.0`: one-way dependency and release-verification rules (ADR-0008, #156); approved-release list moved to `governance/`; `releases/` and `docs/adr/` declared non-normative records; pre-1.3.0.0 changelog moved to history; validator check for application repositories. Second-component change. |
| Hub policy | `1.6.0.0`: personal-data rules PD-1 to PD-5 (D-9), with cross-references in profiles §3.3, LM-10, LM-14 and NN-6 and a validator scope check. Second-component change. |
| Hub policy | `1.5.0.0`: baseline rules BL-1 to BL-7 extracted and the snapshots made history only (D-1); C-50 standing variants; council decisions D-2 to D-8 and D-10 to D-13; C-19 split; validator checks for schema version 1, hosted identity, pre-code adoption, standing variants and section references; the 1.4.2.1 copy fixes. Second-component change. |
| Hub policy | `1.4.2.0`: council fixes from the 1.4.1.0 review, LM-15 untrusted prompt content, TypeScript C-3 and C-10 mechanisms, profiles session resume, Store and Identity, the profiles §5 checks, the standards index, and the release checklist. Third-component change. |
| Hub policy | `1.4.1.0`: KR-16 decision changelogs: a changelog may record decisions before the first tag, one entry per decision naming its issue and where the current statement lives, dated, with an optional time and numeric UTC offset; advisory and forward only. Third-component change. |
| Hub policy | `1.4.0.0`: knowledge records (ADR-0007): advisory, forward-only rules KR-1 to KR-15 for requirements, decisions, questions and priorities: one source of truth, semantic references, decisions as a DAG, two-layer priorities, next-item selection; decision-question template. Second-component change. |
| Hub policy | `1.3.0.0`: one-way dependency (ADR-0006): normative text names no application, non-normative history moves to `docs/history/`, the adoption registry is retired and applications check their own record with `validate.mjs --adoption`. Second-component change. |
| Hub policy | `1.2.2.0`: post-release council patch (S-1 to S-11): session cleanup and resume races closed, Windows unlocked reads allow delete, validator pin and profile-coherence checks, Check clauses for compute rules, AX-7 covers reachable dialogs and panes, wording, template and copy fixes. Third-component change. |
| Hub policy | `1.2.1.0`: clarifications found in the first 1.2.0.0 adoption: the `.architecture-bindings.json` format and template (C-25), a pinned checker version for the AX-7 baseline, and named screen-reader pairs for AX-8. Third-component change. |
| Hub policy | `1.2.0.0`: language, environment and component scope: new packaging values, session rules outside the browser, and the portability, views and accessibility, memory-unsafe code, compute and hosted LLM rule sets. Second-component change. |
| Hub policy | `1.1.2.0`: session cleanup no longer reclaims a browser session because its lock is free; reclaim waits for the idle limit, since a discarded tab drops its lock and returns. Third-component change. |
| Hub policy | `1.1.1.0`: corrections to released text found by the 1.2.0.0 council review: session cleanup no longer deletes live sessions, hosted restore covers blobs, entry points state hub authority. Third-component change. |
| Hub policy | `1.1.0.0`: new normative durable-datastore architectural classification, with four access classes, observable guarantees, and manual review enforcement. Substantial multi-file policy addition, not a copy correction; no authority transfer or automatic application adoption. |
| Hub policy | `1.0.1.1`: copy-only correction to the `profiles.md` status line (stale reconciliation sentence). |
| Hub policy | `1.0.1.0`: pilot refinements (C-43, runner pinning, carve-outs prompt, adoption provenance). |
| Hub policy | `1.0.0.0`: first hub-authored policy release and authority transfer (ADR-0002, ADR-0003, ADR-0004). First-component bump because authority moved to the hub; planned as `0.2.0.0` before that was folded in. |
| Imported policy | `2.2`: preserved portable edition; not converted to a new number. |
| Application | Owned and released by each application repository. |
| Application data | Separate from application software where relevant. |

The hub uses four components for meaningful change chunks, and release notes explain the actual significance. This is deliberately **not SemVer**; the application version convention is BL-6 in the [baseline rules](../standards/baseline-rules.md).

## Hub interpretation

- First component: major approved change to the hub's scope or authority.
- Second: substantial multi-file governance/process changes.
- Third: smaller substantive fixes.
- Fourth: spelling/copy-only corrections.

This mapping is a hub maintenance convention, not a retroactive rewrite of existing application version rules. `0.1.0.0` is a scaffold checkpoint; it does not certify completed standards migration or mature enforcement.

## Tags and meaning

Do not tag an unapproved policy as authoritative. Once approved, use a clearly standards-scoped tag and a release document carrying scope, decisions, compatibility/adoption notes, verification, and owner approval. Documentation-only updates do not bump unrelated app or data tracks.
