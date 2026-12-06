# Language, Environment and Component Scope Requirements

Status: Working requirements (topic file). Not normative. Owner: David Hoyt. Opened 2026-12-02 on branch `proposal/language-and-environment-scope`; merged to `main` only after the details are worked out and approved.

Purpose: record the owner's intended scope for languages, operating environments, datastores and component kinds, and the gaps between that scope and the current standards (policy 1.1.0.0), as input to the standards review.

## 1. Owner requirements

### 1.1 Languages

| Use | Languages |
|---|---|
| Application code (primary) | TypeScript, Clojure, ClojureScript, Rust |
| Android delivery | Kotlin |
| iOS and macOS delivery | Swift |
| Development process (build, packaging, release, data preparation) | Python |
| Backends and standard-OS applications (Windows, macOS, Linux) | Clojure, Rust, Java, Haskell, C++, C |
| Occasional, mainly when incorporating libraries | Java, Haskell, R, library-specific forms of Python, C++, C |

### 1.2 Operating environments

- Web: HTML5 runtime only, either standalone (single file) or hosted.
- iOS (standalone app).
- Android.
- Windows, macOS, Linux: as shells around the web application and as standard-OS applications and backends.
- ChromeOS and the Chrome browser are not separate targets.

### 1.3 Datastores

- Postgres.
- JSON: used today as build-time data for data-driven program construction. Runtime use is possible later, as `jsonb` documents in the database.

### 1.4 Portability

- An application may be moved from one language to another.
- An application may be moved from one runtime environment to another.

### 1.5 Component kinds

- Renderers, a generic term covering graphics, vector code and neural processing.
- Expert systems (unlikely). Candidate library: [Clara Rules](https://github.com/oracle-samples/clara-rules) (Clojure and ClojureScript, Apache-2.0).
- Neural programming: the neural-network techniques LLMs are built on (model definition, training, inference), independent of any specific LLM. Overlaps with neural processing under renderers.
- Hosted LLM services as backend tools. Provider likelihood: Perplexity first; Anthropic, OpenAI and others possible; Amazon low; xAI and Meta extremely unlikely.

### 1.6 Principles

- Most core rules apply across languages; some UI rules apply less to some languages or environments.
- HTML artifact size limits are aspirational. The rule is "small enough".
- C and C++ need safety-oriented coding standards.
- The existing library-inclusion rules (C-24) are retained.

## 2. Current coverage and gaps (policy 1.1.0.0)

| Area | Current standards | Gap |
|---|---|---|
| TypeScript | Normative `application` binding | None |
| Clojure / ClojureScript | One draft stub, `application` class | No split between JVM (backend, OS) and ClojureScript (HTML5) toolchains |
| Rust | Draft stub with proposed matrix; `application` and `platform-shell` | C-18 marked not applicable on the assumption of no native UI |
| Kotlin | Draft `platform-shell` stub: "Android and ChromeOS shells, if a Play Store edition is ever built" | Name Android as a target; remove ChromeOS |
| Swift | Draft `platform-shell` stub; default iOS/macOS shell | None |
| Python | Draft `tooling` stub; `python-analysis` named, not written (resolved on this branch: `analysis` class added to the Python binding, decision D8) | Analysis binding and library-specific Python forms |
| Java, Haskell, C, C++ | No binding; validator rejects undeclared languages | Bindings required |
| R | Named as an `analysis` example in ADR-0003 only | Binding required |
| C / C++ safety | Only Rust RS-1 (unsafe confined to an FFI module) | Safety binding (§2.1) |
| Foreign-function boundaries | C-30 covers schema ownership for cross-binding boundaries | No general rule for calling native libraries from another language |
| Packaging | `single-file`, `hosted-web`, `native-shell`; `server-cluster`, `batch` reserved | No value for standard-OS applications with their own UI, CLIs/daemons, or backend services in non-TypeScript languages |
| Linux | Tauri shell permitted (profiles §3.1) | Not listed as a standard-OS application or backend environment |
| UI rule applicability | C-18 applies "where a VIEW exists"; localization by declared scope | No rules for native (non-web) VIEWs; accessibility undefined (ADR-0003 known gap) |
| Size | C-24: shipped libraries ≤ 5 kB gzip each, ≤ 20 kB per release; artifact contract assertion 6: gzip ≤ baseline × 1.05, CI-blocking | Conflicts with "small enough"; decide which of the ceilings and the regression ratchet remain gates |
| JSON | C-14, C-45–C-49 (build-time data); profiles §3.2 (`jsonb` with `schemaVersion`, validated on read and write, promotion to columns) | None |
| Postgres | Profiles §2.5, §3.2; SQL binding | None |
| Language portability | Language-independent core, roles, ports, C-30, profiles §3.8 kernel isolation | No stated goal or procedure; schema source is Zod (TypeScript-bound); no shared conformance fixtures proving equivalence across implementations |
| Runtime portability | Ports with per-packaging defaults; one SQL dialect; editions are separate MODELs | Moves to and from standard-OS applications not covered |
| Renderers (graphics, vector, neural) | `compute = kernel` reserved; Rust RS-4/RS-5 typed-array kernels; SVG as VIEW assets | No role or rules for GPU/canvas renderers, shader code, SIMD/vector math, or neural inference; no floating-point tolerance rule for non-bit-identical results |
| Expert systems | None | Rule bases as DATA (C-14, C-45) versus code; rule-engine determinism and testing |
| Neural programming | None | Binding or component rules for model definition, training and inference: model and weight artifacts as versioned, hashed DATA with provenance; seeded, reproducible training; inference determinism and numeric tolerance; inference as a port so a model can move between runtimes (for example ONNX, Core ML, WebGPU, native); weight licensing under C-26 |
| Hosted LLM services as backend | None | Provider-neutral port for model calls with one adapter per provider, so changing provider is a recorded port substitution (profiles §3.6), not a code change; Perplexity as the first adapter; non-deterministic output versus C-23; recorded fixtures for tests; output validation (C-15); cost and rate limits; data-sent policy; citation handling (C-49); keys through the `Secrets` port (C-31) |
| ADR status lines | ADR-0002 and ADR-0003 still say "not yet part of a normative policy release" | Stale since 1.0.0.0 |

### 2.1 C / C++ safety outline (proposed starting point)

- C and C++ only for incorporating existing libraries, reached through one typed boundary; new logic in a memory-safe language.
- Warnings as errors; clang-tidy and static analysis in CI.
- Address and undefined-behavior sanitizers in tests; fuzzing of the boundary.
- A named subset of an established guideline (candidates: SEI CERT C, C++ Core Guidelines).

## 3. Decisions

1. Neural programming (owner, 2026-12-02): one language-independent component rule set, linked from the core, holds the shared rules (model and weight artifacts, training reproducibility, inference determinism and tolerance, the inference port, weight licensing). Each binding used for neural work adds short notes on its toolchain and mechanisms only. Not a separate language class. Extended on 2026-12-02 to graphics, vector compute and tuple processing, which share the same concerns: one [compute and rendering rule set](../../../standards/components/compute.md) with common rules (`CK-n`) and per-domain sections (`NN`, `GR`, `VC`, `TP`), plus a `Compute` port. Open, multi-vendor standards are preferred (aspirational); vendor environments such as CUDA or Metal are recorded port substitutions with an open or CPU path retained. Done on this branch as a draft.

2. Size (owner, 2026-12-02): the gzip regression check (baseline × 1.05) stays a CI gate that requires a reviewed re-baseline; the absolute ceilings in C-24 (5 kB per library, 20 kB per release) become guidance. The rule is "small enough". Done on this branch: C-21, C-24 and the TypeScript binding.
3. Packaging (owner, 2026-12-02): add packaging values for standard-OS applications (Windows, macOS, Linux), CLIs and daemons, and backend services; `server-cluster` and `batch` stay reserved. Done on this branch: `os-app`, `os-tool`, `backend-service` in profiles §1, §3.1, §3.6 and §4; [ADR-0005](../../adr/0005-standard-os-and-service-packaging.md); validator and tests.
4. Clojure (owner, 2026-12-02): two bindings. [Clojure](../../../standards/bindings/clojure.md) covers the JVM; [ClojureScript](../../../standards/bindings/clojurescript.md) covers HTML5 targets. Done on this branch.
5. Secondary languages (owner, 2026-12-02): draft stubs now; each becomes a full binding at first use. [Java](../../../standards/bindings/java.md), [Haskell](../../../standards/bindings/haskell.md), [R](../../../standards/bindings/r.md), [C](../../../standards/bindings/c.md) and [C++](../../../standards/bindings/cpp.md) stubs done on this branch.
6. C and C++ safety (owner, 2026-12-02): a full component rule set, [memory-unsafe code](../../../standards/components/memory-unsafe-code.md) (`MU-1`–`MU-19`), referencing SEI CERT C and C++, the C++ Core Guidelines, MISRA C:2025 and C++:2023, the OpenSSF compiler hardening guide, Clang sanitizers and libFuzzer, and CISA/NSA memory-safety guidance. Applies to C and C++ and to unsafe regions in every other language. Done on this branch as a draft. Adoption-record `memoryUnsafe` fields added to the template, the rule set and the validator, with tests.

7. Expert systems (owner, 2026-12-02): a [stub](../../../standards/components/expert-systems.md) only, with topics listed. Clara Rules is mentioned as the owner's last-known best fit, to be revisited (alternatives, maintenance, C-24) if an expert system is needed. The fuller Clara-specific draft is kept in history at commit `da2e25e`.
8. Portability (owner request, 2026-12-02): [portability rules](../../../standards/portability.md) drafted on this branch: design rules that apply now (declared scope, JSON Schema as the language-neutral schema source, shared conformance fixtures, portable core constructs, declared value semantics, neutral interchange formats, runtime differences confined to ports, dependency counterparts, stable identifiers) and a porting procedure (ADR first, one component at a time, equivalence gate with fixtures and differential tests, no data change in a language port, profile re-check, record updates, retirement).
9. Remaining drafts (owner request, 2026-12-02), done on this branch:
   - [Hosted LLM services](../../../standards/components/llm-services.md) (`LM-1`–`LM-14`) and the `LanguageModel` port; Perplexity Agent API as the default adapter.
   - [Views and accessibility](../../../standards/views-and-accessibility.md) (`VW-1`–`VW-6`, `AX-1`–`AX-10`), targeting WCAG 2.2 AA, with WCAG2ICT for native interfaces.
   - Kotlin and profiles §3.1 name Android; ChromeOS removed.
   - ADR-0002 and ADR-0003 status lines corrected.
   - Validator requires the new bindings, components and ADR-0005.
   - [Draft release note 1.2.0.0](../../../releases/1.2.0.0.md) and changelog entry.

## 4. Remaining work

- Done 2026-12-02: owner review of the branch; council review, re-verification, re-checks and final re-check (verdict: ready for bounded pilot); draft merged to `main` (PRs #18, #19, #22–#24).
- Done 2026-12-03: Windows session-lock test (`session-windows` CI job, hub PRs #29 and #32).
- Closed early 2026-12-03 by owner decision: the [pilot](../pilots/1.2.0.0-pilot.md), with OmniUnit evidence only.
- Done 2026-12-03: owner release decision, approval and tag `standards-1.2.0.0`. The final criterion re-rating moves to a post-release council review.
- Open: binding promotion for SQL and Python (declared by applications, awaiting promotion); a Python `application` class (D11).
- Portability transition (owner, 2026-12-02): book-converter keeps hand-written Zod tested against shared fixtures with JSON Schema as the source; new applications may use Ajv standalone. Row schemas stay Drizzle-sourced. Each records a migration item at next adoption. Row source (owner, 2026-12-02, decision D3a): Drizzle table definitions author rows for TypeScript applications; generated migrations are committed as the language-neutral record, with a CI drift check. OmniUnit scope (owner, 2026-12-02, decision D3b; revised 2026-12-03): OmniUnit declares an empty PT-1 list. It remains a TypeScript application delivered as one HTML5 file, not networked and with no backend, for any OS with a modern browser; conversion to other languages is premature. It therefore owes no PT-3 fixtures or PT-8 counterparts, and its Zod schemas are outside PT-2's mandatory scope. The 2026-12-02 decision named its unit-conversion and calculator core under PT-1. License bar (owner, 2026-12-02, decision D7): C-24's bar is a preference; C-26 is the gate and accepts EPL-1.0 and EPL-2.0 with notice duties. Python analysis (owner, 2026-12-02, decision D8): the Python binding declares `tooling` and `analysis`. Backend identity (owner, 2026-12-02, decision D4): multi-user `backend-service` is in 1.2.0.0 scope; user scope derives only from verified end-user credentials or verifiable delegation (profiles §3.3). Unsafe-code scope (owner, 2026-12-02, decision D6): one `memoryUnsafe` entry per directly incorporated C/C++ library, first-party component or unsafe region; runtimes and platform libraries excluded; transitive dependencies covered by monitoring; MU-8–MU-10 and MU-14 first-party only. Fixture scope (owner, 2026-12-02, decision D2): PT-3 fixtures cover components named under PT-1 and cross-binding contracts, at public-contract granularity; elsewhere C-22 tests suffice. Cutover (owner, 2026-12-02, decision D3): new boundaries comply now; existing boundaries convert when their schema or contract next changes, or before a port begins; a migration item is a portability-section list entry, not a C-27 exception. History & Prehistory and apple-music already use JSON Schema; Unicode Explorer has no Zod. Durable backups (owner, 2026-12-02, decision D5): `device-durable` promises OS backup only where the OS includes the container by default (macOS Time Machine, iOS); elsewhere export and import are the route, disclosed in the README, because [Windows Backup](https://support.microsoft.com/en-us/windows/back-up-and-restore-with-windows-backup-87a81f8a-78fa-456e-b521-ac0560e32338) covers user folders, settings and apps but not AppData, and the [XDG Base Directory specification](https://specifications.freedesktop.org/basedir-spec/latest/) defines locations, not backup. Tooling libraries (owner, 2026-12-02, decision D6a): libraries used only by unshipped `tooling` or `analysis` code are `use: unshipped` entries needing MU-15, MU-16 and MU-7 only for untrusted input (example: Unicode Explorer's `uharfbuzz` and `brotli`). Boundary adapters (owner, 2026-12-02, decision Q-R2): `memoryUnsafe` kind `boundary-adapter` for C or C++ adapters needs no MU-2 exception; first-party C or C++ beyond the adapter still does. Clarifications (owner, 2026-12-02, decision D9): PT-6 allows Transit or EDN between Clojure and ClojureScript inside one application; AX-8 requires a full pass for major releases and a smoke test otherwise, with HTML5 platforms defined as browser and screen-reader pairs; `os-app` signing applies to distributed builds only. Binding class for headless packagings (owner, 2026-12-02, decision D11): `os-tool` and `backend-service`, like `os-app`, require an `application`-class binding, because shipped code that holds domain logic belongs to that class (ADR-0003 class boundary trigger); a Python tool or service waits for a Python `application` class. Browser session reclaim (owner, 2026-12-02, decision D12, released as 1.1.2.0): a free writer lock never ends a browser session; sessions are reclaimed only at their idle limit or by their end action. A closed-tab mark written on `pagehide` was approved first and rejected after testing: headed Chromium fires `pagehide` with `persisted` false for a discard, as for a close. The release number is 1.1.2.0, not 1.1.1.1, because the versioning convention keeps the fourth component for copy-only fixes. Pilot (owner, 2026-12-02, decision D10): a [pilot](../pilots/1.2.0.0-pilot.md) on `omniunitconverter-calculator` and `apple-music` against a branch SHA, with stated exclusions, controls and exit.

## 5. Language roles (owner, 2026-12-05)

The owner's requirements, in the owner's words. They refine §1.1 and do not rewrite it. The owner's framing: "This is mainly stub commentary. We have little/no applications in this space yet. This is uncertain and won't be fleshed out until we need it." So nothing here changes the standards now. A release plan takes up the open questions below when a first back-end, standard-OS or analytics adoption is planned (#67, #68).

> For web UI apps clojure,c,c++,java,haskell,rust as back end only languages. They can make UI elements, such as images and moyion/videos. But the UI and client side application controllers will belong to typescript, clojurescript on the web side. Kotin & swift for the android and apple OSs for the wrapping of html applications.
>
> For Windows, Linux, and MacOS, any of the languages can be used for the back end and/or the UI end, if html is not going to be the basis of the UI. On the back end or complete application for the mainstream OSs, clojure and rust are the first languages of choice, then java. Probably rust for the first choice, but that might change. There are atill good reasons for java, c++, c to be used. In special cases Fortran. Python remains the tooling language, with development & support tools also using the language the application is written in.
>
> Libraries can come or be most comfortable with one or more of these languages. So the entire system may use multiple languages. Libraries frequently have their preferred usage models. Interprocess and inter computer communications is an open issue.
>
> For most analytics, the R system is the default. Creating xlsx output & reports might be appropriate. Also CSV and json files. XML may also be used in some cases.

### 5.1 Against the standards at 1.9.4.0

| Requirement | Current text | Status |
|---|---|---|
| Web apps: Clojure, C, C++, Java, Haskell and Rust are back-end only. They may produce UI assets (images, motion, video). The UI and client-side controllers are TypeScript or ClojureScript. | ADR-0003 lists Rust and Clojure in the `application` class, which includes views, with no web-specific limit. | Open question Q-1. |
| Windows, Linux and macOS without an HTML UI: any language for the back end and/or the UI. | Standard-OS packaging (ADR-0005); views rules cover native interfaces (VW-1 to VW-6). | Mostly covered. |
| Back-end or complete-application order for mainstream OSs: Rust (probably first, may change), Clojure, then Java. C++ and C remain valid. Fortran in special cases. | Back-end languages are listed without an order. Fortran is not in the declared scope and has no binding. | Open questions Q-2 and Q-3. |
| Kotlin and Swift wrap HTML applications on Android and Apple OSs. | Profiles §3.1, Mobile (D-6): Swift and Kotlin `native-shell` around the web application. | Matches. |
| Libraries bring their own languages and usage models, so a system may use several languages. | PT-6: cross-binding messages use JSON with `schemaVersion`. | Formats only. Open question Q-4. |
| Communication between processes and between computers. | No rule. | Open question Q-5 (the owner's open issue). |
| R is the default for most analytics. Output: xlsx reports, CSV and JSON files, sometimes XML. | §1.1 lists R as occasional. C-14 orders formats JSON, XML, CSV, XLSX, with the reason recorded when JSON does not fit. | Open question Q-6. |
| Python is the tooling language. Development and support tools may also use the application's language. | C-19g (from 1.8.6.0). | Matches. |

### 5.2 Open questions

- **Q-1** Does the core or profiles state the web split: back-end languages may produce UI assets but not the UI or client controllers? Is it a class restriction, or a packaging rule for `web` targets?
- **Q-2** Is the back-end language order recorded as a hub default, with Rust first and the owner's caveat that it may change, or left to each application's ADR?
- **Q-3** Does Fortran enter the declared language scope, with a draft stub alongside C and C++ under the memory-unsafe code rules, or stay a per-application exception?
- **Q-4** How does a multi-language system record each library's language and usage model: as bindings in `.architecture-bindings.json`, as ports, or as both?
- **Q-5** Communication between processes and between computers: transports, contracts and failure handling. Open, as the owner says.
- **Q-6** Is R the default `analysis` binding? Does analytics output get its own format order, with xlsx for reports, then CSV and JSON, and XML in some cases, or is it a documented C-14 departure?
