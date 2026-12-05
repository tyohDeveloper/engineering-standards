# Changelog

## Unreleased

- `lifecycle/` added (draft, non-normative): business-to-CI lifecycle layer and HTML field guide to Anthropic's tools.

## 1.9.4.0 — 2026-12-05

- Release 1.9.4.0, owner-approved 2026-12-05 (PRs #269–#271; plan #268): new rule C-52, memoization needs measured benefit; recomputing is the default, and a cache needs a recorded measurement; TypeScript and Python map it as review-checked. See the [release note](releases/1.9.4.0.md).

- (#268, W-5): the TypeScript and Python bindings map C-52 as review-checked, and their Memoization notes say the C-27 exception records the measurement. The existing memoizer lints are listed as the tool part in PURE and DATA (TypeScript) and outside the entry module (Python).

- (#268, W-1 to W-3): new coding-core rule C-52, Memoization needs measured benefit. Memoization and hand-written caches are rarely used, because caching overhead is frequently more expensive than repeating the call. Recomputing is the default. A cache needs a recorded measurement (workload, time with and without the cache, tool, date): in the C-27 exception in PURE and DATA, and in the architecture document elsewhere. Mandatory for `application` and `platform-shell`, and for `tooling` where run time matters. Review-checked; the existing memoizer lints stay in PURE and DATA (W-4).

## 1.9.3.0 — 2026-12-05

- Release 1.9.3.0, owner-approved 2026-12-05 (PRs #265–#267; plan #264): TypeScript C-3 flags `memoize` reached as a member, as through a lodash default import; the SQL fixture tests the C-19 replay on a previous-release snapshot. See the [release note](releases/1.9.3.0.md).

- (#264, U-2): the SQL fixture tests the C-19 replay on a previous-release snapshot. `replay.mjs --previous previous-release.json` applies the migrations up to the previous release's last one, loads `seed/previous-release.sql`, then applies the rest. New violation `c19-previous-release` (a `NOT NULL` column with no default) passes the empty-database replay and fails this one. The SQL binding's C-19 line says so.

- (#264, U-1): the TypeScript C-3 rules flag a call of a `.memoize` member in PURE and DATA (`no-restricted-syntax` in `c3-config.mjs`), which reaches lodash `memoize` through a default import. A namespace import was already flagged by `no-restricted-imports`. Three fixtures and a control in `fixtures/c3-memoize-member/`; 229 checks. The binding's review list drops `_.memoize` on a default import.

## 1.9.2.0 — 2026-12-04

- Release 1.9.2.0, owner-approved 2026-12-04 (PRs #259–#260; plan #258): the Pure function term separates "identical" from "the same"; developer wording only. See the [release note](releases/1.9.2.0.md).

- (#258, S-1 to S-3; #254): the coding core's Pure function term gains a paragraph, "Identical versus the same". An input is identical only if nothing changed it between calls. A pure function may take a mutable parameter, but then a later result may differ. The paragraph names the existing signs of impurity (Internal state, External mutable data, Changed inputs; I/O, Overridable calls, Stateful inputs) rather than restating them. Purity is easiest with scalar or unchangeable inputs. Developer wording only; no rule, check or binding change.

## 1.9.1.0 — 2026-12-04

- Release 1.9.1.0, owner-approved 2026-12-04 (PRs #249–#253; plan #248): the hub ships the KR-8/KR-9 dependency cycle check and the KR-12 one-level-label check, which read a tracker-neutral JSON file written by a GitHub export helper; the model council rubric is revised with RB-1 to RB-5 and adopted as non-normative guidance for council runs. See the [release note](releases/1.9.1.0.md).

- (#248, P-5): the [model council rubric](reviews/model-council-rubric.md) is revised with the 1.4.1.0 council's RB-1 to RB-5 and adopted as non-normative guidance for council runs. It was renamed from `model-council-rubric.proposal.md`. Changes: one severity scale with a mapping (RB-1); a short-form record and routine-review path, with ratings citing findings rather than counts (RB-2); no pinned commit (RB-3); a packet intake step that verifies each exemplar's adoption state from its record (RB-4); memory-unsafe or native target and pre-code adoption scenarios (RB-5). No policy, enforcement or adoption change. #65 is answered at release.

- (#248, P-3, P-4): `tools/kr/labels.mjs --input tracker.json [--since date] [--decision-label decision] [--level-prefix "priority: "]` reports open decision issues without exactly one KR-12 level label. It exits 1 on findings. Two tests. The Checks paragraph in [knowledge records](standards/knowledge-records.md) names all three checkers and the export helper. The hub adds no CI job for them (P-4). Closes the tooling part of #64.

- (#248, P-2): `tools/kr/cycles.mjs --input tracker.json [--since date]` reports KR-8/KR-9 dependency cycles among open items' "blocked by" links when a cycle contains an item created on or after `--since`. It exits 1 on findings. Three tests.

- (#248, P-1): the knowledge-record tracker checkers read a tracker-neutral JSON file (`tools/kr/tracker.schema.json`, with the loader `tools/kr/tracker.mjs`). `tools/kr/export-github.mjs` writes it for a GitHub repository with `gh api graphql` (`labels`, `blockedBy`). Only the helper needs credentials. Three tests on a recorded page.

## 1.9.0.0 — 2026-12-04

- Release 1.9.0.0, owner-approved 2026-12-04 (PRs #240–#244; plan #239): `sync-ports.json` is the one list of synchronous ports and the lint config reads it; TypeScript flags explicit allocation (`new`) in PURE and DATA; the hub ships `tools/kr/links.mjs`, the internal-hyperlink lint for KR-4 and KR-5; the hub's own text is exempt from KR-5. See the [release note](releases/1.9.0.0.md).

- (#239, M-4): the knowledge-records page states that the hub's own standards, governance pages and templates are exempt from KR-5, because their relative links are navigation for readers. The KR rules apply to adopting repositories. AGENTS.md follows.

- (#239, M-3; #64): the hub provides the knowledge-record internal-hyperlink lint, `tools/kr/links.mjs` (KR-4, KR-5). It checks only Markdown lines added since `--base` and reports content links inside the repository; navigation lists and table rows, external citations, images and code are exempt. Five tests run in `npm test` (117). The KR Checks paragraph says it exists; the KR-8 and KR-12 checks follow later.

- (#239, M-2): the TypeScript C-3 rules flag explicit allocation, `no-restricted-syntax` on `NewExpression` in PURE and DATA (`c3-config.mjs`). A kept `new` disables the rule on that line with a `pure: <reason>` reason. Literals and `map` results stay unchecked, and C-51 selectors merge into the same entry. Six fixtures and a control. The Rust draft binding proposes `Box::new` and `Vec::with_capacity` in clippy `disallowed-methods`. Python has no rule.

- (#239, M-1): synchronous data I/O ports are listed in the application's `sync-ports.json` (new template), each with its port, files and reason. The architecture document names the file instead of repeating it, and the binding's lint configuration builds its per-port overrides from it, so they cannot diverge. C-51, the TypeScript C-51 section and the architecture template follow. The TypeScript fixture builds `c51-port-ignored` from a sample file.

## 1.8.8.0 — 2026-12-04

- Release 1.8.8.0, owner-approved 2026-12-04 (PRs #232–#235; decisions in #229 and #231): the coding core restates the Pure function term around developer responsibility, with one list of the signs of impurity (including allocation of a returned value and deliberate throws) and what is not a sign; the `pure:` marker overrides a sign; checks stay cheap. The Swift binding's Purpose names platform frameworks generically (#91). See the [release note](releases/1.8.8.0.md).

- (#91, K-7 in #231): the Swift binding's Purpose line names "platform media and account frameworks" instead of MusicKit. The profiles §6 source link stays.

- (#229, J-2): the comments on `tests/typescript-rules/fixtures/c3-purity/local-mutation.ts` and `readonly-read.ts`, and the docstring of the Python fixture's `scale_factors`, no longer present them as pure. Each returns a newly allocated value, a sign of impurity that no lint rule checks. Lint results are unchanged.

- (#229, J-1 and J-3): the coding core restates the Pure function term around developer responsibility. Identical result for identical inputs; the developer decides, and a wrong claim is a bug; checks stay cheap. It adds one list of signs of impurity: external mutable data, changed inputs, I/O (transitive), no return value, stateful inputs, overridable calls, deliberate throws, allocation including a newly allocated return value, and internal state (memoization). It also lists what is not a sign: scalars including strings and immutable bytes, how the runtime returns a value, stack overflow, and mostly division by zero. Read-only inputs are acceptable; scalars only is a habit; the `pure:` marker overrides a sign. The 1.8.5.0 sentence keeping pure a function that changes a value it created is replaced. The owner's words are recorded in the requirements log §5.

## 1.8.7.0 — 2026-12-04

- Release 1.8.7.0, owner-approved 2026-12-04 (PRs #222–#226; plan #221): enforcement gaps recorded as review-checked become tool-checked. TypeScript C-3 bans the `process` global and the Node I/O modules in PURE and DATA (`c3-config.mjs`); TypeScript C-51 rejects `require()`, literal dynamic imports of `node:fs`, `node:child_process` and `node:sqlite`, and synchronous XHR; Python bans the `functools` memoizers; BL-7 agrees with `provided` targets. See the [release note](releases/1.8.7.0.md).

- (#221, G-6): BL-7 states that its build check, resolving each mandated binding in the built artifact, applies to imported libraries. Bindings with `provided` targets (from 1.8.6.0) are confirmed in review at each `reviewOn` (profiles §3.6).

- (#221, G-3): the Python binding's `banned-api` list bans `functools.cache`, `functools.lru_cache` and `functools.cached_property` outside the entry module. A memoizing function keeps a per-line `# noqa: TID251` with its C-27 exception reference. Planted violation `c3-memoize`.

- (#221, G-2): the TypeScript C-51 rules add `@typescript-eslint/no-require-imports` and `no-restricted-syntax`. The latter rejects a dynamic `import()` of a literal `node:fs`, `node:child_process` or `node:sqlite`, and `.open(...)` with a literal `false` third argument (synchronous XHR). A computed `import()` specifier stays review-checked. `c51-config.mjs` gains six fixtures.

- (#221, G-1): the TypeScript C-3 row closes its C-19f list. In PURE and DATA, `no-restricted-globals` and `no-restricted-properties` add `process`, and the restricted imports ban the Node I/O modules (`fs`, `fs/promises`, `net`, `http`, `https`, `http2`, `dgram`, `dns`, `tls`, `child_process`, `os`, `readline`, `cluster`, `worker_threads`, `process`, `sqlite`) with and without `node:`. `tests/typescript-rules/c3-config.mjs` merges all C-3 lists into one entry per rule, with eleven fixtures and merged-config checks.

## 1.8.6.0 — 2026-12-04

- Release 1.8.6.0, owner-approved 2026-12-04 (PRs #209–#215; plan #208; decisions on #116–#122): system-environment gaps. Logging from the environment, `Store` access order and provided APIs, datastore order, environment mandates as BL-7 bindings with `provided` targets, Linux preferred for backends, JSON default for data and configuration (C-14), links by UUID or unique semantic symbol (C-16), and C-19g helper-tool languages. See the [release note](releases/1.8.6.0.md).

- (#122): new C-19g, Standard tools and helper languages. Setup and compilation use standard CI tools. Helper tools (build scripts, generators, custom checkers) are written in the application's binding language or in Python (`tooling` class); shell is invocation glue only. C-19 now has seven items.

- (#120): C-16 lets a link between records, or to a subset inside the data, use a UUID or a unique semantic symbol declared unique in its schema. It never uses a position, index or display text; generated identifiers stay UUIDs. Schema validation checks symbol uniqueness. Profiles §3.8 follows.

- (#119): C-14 defaults data and configuration files to JSON with a JSON Schema. When JSON does not fit or a consumer requires another format, the order is XML, CSV, XLSX, and the architecture document records the format and reason; the architecture template's Contracts section gains the slot. PT-2 is unchanged.

- (#121): profiles §3.1 prefers Linux for `backend-service`, and adds environment-mandated components for every packaging value. The hosting environment or an external standard may provide or require the OS, a datastore, a service or an application. Each is recorded as a BL-7 mandated binding with `provided` targets, overriding a stated preference without a C-27 exception.

- (#118): profiles §3.2 states the datastore order (PostgreSQL, other SQL, non-SQL). A store the environment or an external standard mandates is a BL-7 mandated binding, not a C-27 exception. A non-relational case needs an ADR in the application. In `.architecture-bindings.json`, an environment-provided component gives `provided` in place of the import fields. The C-25 check skips it, and review confirms it; the template gains an example.

- (#117): profiles §3.6 adds Store access. The `Store` adapter uses the first available method: provided subroutine calls, RPCs, stored procedures, an SQL interface library, raw SQL. A datastore behind a provided API is a recorded port substitution whose contract schema is the boundary's schema source (C-30); §3.2 applies only to stores the application owns; C-51 applies.

- (#116): profiles §3.6 adds Auditing and logging. They use the hosting environment's facilities; where it supplies none, a well-regarded library recorded in `.architecture-bindings.json`; a home-grown mechanism needs a C-27 exception. LM-14, PD-4, PD-5 and the `hosted-durable` structured-logs rule still say what is logged.

## 1.8.5.0 — 2026-12-04

- Release 1.8.5.0, owner-approved 2026-12-04 (PRs #204, #205, #206 and #207; plan #203): the coding core defines a pure function and C-3 requires PURE and DATA functions to be pure; the TypeScript and Python bindings map their types, define the `pure:` marker and add cheap checks. See the [release note](releases/1.8.5.0.md).

- (#203, B-3): pure-function checks. TypeScript: `no-param-reassign` with `props: true` and a memoizing-import ban, merged with the cryptography imports in `tests/typescript-rules/c3-purity-config.mjs`; thirteen fixtures, three cases. Python: `mypy --strict` on `Mapping`/`Sequence` parameters, ruff `B006` and `PLW0603`; three planted violations, and the clean fixture's PURE functions take a `Mapping` and a `Sequence`.

- (#203, B-2): the TypeScript and Python bindings each add a Pure functions (C-3) section. It maps their types to the core cases (not pure by default when taken as input, values that need no declaration) and defines the declaration marker (`// pure: <reason>`, `# pure: <reason>`) and the memoization helpers that need a C-27 exception. The SQL `schema` row states that the mapping does not apply.

- (#203, B-1): the coding core's Terms define a pure function. A function that keeps internal state between calls or alters its input is not pure. Purity is transitive. Advancing an iterator, generator, cursor, stream or file handle, or a method that changes its object, is not pure. Where values are not guaranteed immutable, a function that takes a class instance, pointer or mutable reference is not pure by default unless a binding-defined marker comment declares it pure with a reason. Memoization is internal state and needs a C-27 exception in PURE or DATA in every language. C-3 requires PURE and DATA functions to be pure.

## 1.8.4.0 — 2026-12-04

- Release 1.8.4.0, owner-approved 2026-12-04 (PRs #196, #197 and #198): the TypeScript binding checks cryptography in PURE and DATA with a tested import rule; the Rust draft binding proposes clippy and cargo-deny checks. See the [release note](releases/1.8.4.0.md).

- The Rust draft binding's C-3 row replaces the cryptography C-19f gap with proposed mechanisms. A per-crate `clippy.toml` disallows `getrandom::getrandom`, `getrandom::fill`, `rand::random` and `rand::rngs::OsRng` in `pure` crates. `cargo-deny` `[bans] deny` with `wrappers` keeps cipher and signing crates in effect and adapter crates. The row stays review-checked until a Rust fixture runs in CI.

- (clears the cryptography C-19f gaps from 1.8.1.0 and 1.8.3.0): the TypeScript binding's C-3 row checks cryptography with `@typescript-eslint/no-restricted-imports` in PURE and DATA: only `createHash`, `createHmac`, `hash`, `getHashes` and `timingSafeEqual` from `node:crypto`, and no cipher or signing packages (`@noble/ciphers`, `@noble/curves`, `@noble/post-quantum`, `tweetnacl`, `libsodium-wrappers`, `node-forge`, `jose`). The reference configuration is `tests/typescript-rules/c3-crypto-config.mjs`, with fourteen fixtures.

## 1.8.3.0 — 2026-12-04

- Release 1.8.3.0, owner-approved 2026-12-04 (PRs #189, #190, #192 and #193; decisions in #188 and the owner's correction of the I/O text): TypeScript C-51 lint rules with profile defaults and overrides, tested in a new `typescript-rules` CI job; encryption, decryption, signing and verification are I/O, and only hashes with an accumulator are pure. See the [release note](releases/1.8.3.0.md).

- (#114 follow-up, owner correction of 2026-12-04): encryption, decryption, signing and verification are I/O, not pure; only hashes with an accumulator, and HMAC, are pure. The core I/O list and C-4 add cryptography other than hashing; the Python binding's `TID251` list bans the `cryptography` and `nacl` packages, with a planted `c3-encryption` violation; the TypeScript and Rust C-19f gaps name cipher and signing functions.

- (#188, L-6): `tests/typescript-rules/` gains the C-51 reference configuration (`c51-config.mjs`), sixteen TypeScript fixtures and three cases (rules on, per-port override, rule off), a pinned lockfile, and a `typescript-rules` CI job; the C-3 and C-11 cases now run in CI too.

- (#188): the TypeScript binding's C-51 row becomes tool-checked. A new section sets the rules (`@typescript-eslint/no-restricted-imports` with a Node-computed `*Sync` list, a `node:sqlite` ban, storage globals and properties, `no-floating-promises`, and unused disable directives as errors), where they are on by default (browser, request handlers, `os-app` UI; off for `os-tool` and tooling), three override levels, and "await straight away" as the default advice.

## 1.8.2.0 — 2026-12-04

- Release 1.8.2.0, owner-approved 2026-12-04 (PRs #183 to #185, decisions in #115): new core rule C-51, data I/O asynchronous where the platform offers it, with binding modes and an architecture-template slot. See the [release note](releases/1.8.2.0.md).

- (#115): the TypeScript and Rust bindings give C-51 a review-checked mode (a synchronous-Node-call lint rule for TypeScript is a C-19f lint plan); Python `tooling` is advisory, and SQL `schema` not applicable.

- (#115, option A): new core rule C-51 (group A): data I/O ports are asynchronous where the language and platform offer it; a synchronous data I/O port is allowed where the platform has no asynchronous form or blocking harms nothing (a command-line tool or build script reading its inputs), and is listed with its reason in the architecture document.

## 1.8.1.0 — 2026-12-03

- Release 1.8.1.0, owner-approved 2026-12-03 (PRs #177 to #179, decisions in #114): one I/O definition in the coding core, with hashing over bytes passed in stated as pure; C-3, C-4 and C-23 refer to it, and the Python binding's `TID251` list follows it. See the [release note](releases/1.8.1.0.md).

- (#114): the Python binding's `TID251` list also bans `secrets`, `uuid.uuid4`, `os.urandom`, `os.environ`, `os.getenv`, `hashlib.file_digest` (a hash that reads its own input) and `datetime.date.today` outside the entry module; `hashlib` and `hmac` over values stay allowed. `tests/python-rules/` gains a pure incremental hash, which passes, and planted random-byte, environment and file-reading-hash violations. The TypeScript and Rust C-3 rows record the I/O they do not yet cover (C-19f).

- (#114, option A): the coding core defines I/O once (files, network, datastores, clock, randomness including keys and nonces, reading stored secrets, environment, OS calls), and states that hashing and other cryptography over values passed in are pure; C-3 forbids I/O in PURE and DATA, C-4 adds randomness to the ports, and C-23 injects every I/O source in tests.

## 1.8.0.0 — 2026-12-03

- Release 1.8.0.0, owner-approved 2026-12-03 (PRs #167 to #173, decisions in #63): Python binding class `tooling` and SQL binding class `schema` normative, each with a rule matrix, gate commands and a hub fixture in CI; binding promotion no longer depends on an application. See the [release note](releases/1.8.0.0.md).

- (#63): the Python binding (class `tooling`) and the SQL binding (class `schema`) are normative from 1.8.0.0; Python class `analysis` stays draft. The standards index lists both.

- (#63, B-5): `tests/sql-rules/` fixture for the SQL `schema` binding: a clean Drizzle Kit project passes lint, generate, replay and push, and four planted violations (PT-2 twice, C-25, C-19a) each fail their check; CI runs it in the new `sql-rules` job.

- (#63, B-4): SQL binding class `schema` gets its rule matrix and gate commands: `sqlfluff` with a committed `.sqlfluff`, the Drizzle Kit drift check, and a PGlite replay of all migrations as the dialect-subset check (replacing a support list kept by hand). Other migration tools are held to the same outcomes.

- (#63, B-5): `tests/python-rules/` fixture for the Python `tooling` binding: a clean project passes the seven gate checks and nine planted violations (C-3, C-14, C-15, C-19a, C-20, C-23, C-31) each fail their check; CI runs it in the new `python-rules` job.

- (#63, B-2, B-3): Python binding class `tooling` gets its rule matrix (every core rule has a mode) and a pinned `uv` toolchain with gate commands (`ruff`, `mypy --strict`, `pytest` with `pytest-socket`, `vulture`, `deptry`, `pip-licenses`). Class `analysis` stays draft.

- (#63, B-1): binding promotion no longer depends on an application: the owner opens it as a hub issue, `tool-checked` modes are tested against hub fixtures in `tests/<binding>-rules/`, and applications move to the release in their own uplift. No stub status line ties promotion to an adoption.

## 1.7.0.0 — 2026-12-03

- Release 1.7.0.0, owner-approved 2026-12-03 (PRs #157 to #163, decisions in #156, ADR-0008): one-way dependency and release-verification rules, the approved-release list moved to `governance/`, record directories declared non-normative, and a validator check for application repositories. See the [release note](releases/1.7.0.0.md).

- (#156): the owner's standards-and-application boundary requirements and decision log are recorded in `docs/history/requirements/standards-application-boundary.md`.

- (#156, P-5): the validator fails if a file outside `releases/` and `docs/` names a `tyohDeveloper/` repository other than this hub; `governance/adoption.md` extends the no-application rule to `reviews/`, `lifecycle/` and the root. Two tests added.

- (#156, P-4): `standards/baseline-rules.md` identifies its source snapshots by SHA-256 in the source manifest, not by application repository name; the snapshot test reads its path from the manifest. Snapshot directories keep their names in `docs/history/`.

- (#156, P-3): the changelog sections for 0.1.0.0 to 1.2.2.0 move unchanged to `docs/history/changelog-before-1.3.0.0.md`, with link targets updated; `CHANGELOG.md` points to them.

- (#156, P-1): `releases/approved.json` moves to `governance/approved-releases.json`; `releases/` holds only non-normative release notes (`releases/README.md`). Links to the list are updated; no note's text changes.

- (#156, ADR-0008): `governance/adoption.md` states the one-way dependency (normative directories name no application; applications are uplifted separately), `governance/authority-and-release.md` limits release verification to hub inputs, `docs/adr/` is declared non-normative records, and the release template gains a manual application-name review.

## 1.6.0.0 — 2026-12-03

- Release 1.6.0.0, owner-approved 2026-12-03 (PR #153, decision D-9 in #83): personal-data rules PD-1 to PD-5, cross-references and a validator scope check. See the [release note](releases/1.6.0.0.md).

- (#83): the validator requires a record with `identity = authenticated` or `"personalData": true` to name PD-2 to PD-5 in `checks[]`, and rejects `personalData: false` under `authenticated`.

- (#83): profiles §3.3, LM-10, LM-14 and NN-6 refer to the personal-data rules; the architecture template has a Personal data section.

- (#83, decision D-9): new normative page `standards/personal-data.md`, rules PD-1 to PD-5 (inventory, export, deletion, retention, logs) for `authenticated` applications and any that hold other people's personal data.

## 1.5.0.0 — 2026-12-03

- Release 1.5.0.0, owner-approved 2026-12-03 (PR #147, decisions in #69): baseline rules extracted (BL-1 to BL-7), C-50 standing variants, council decisions D-2 to D-8 and D-10 to D-13, stricter adoption checks, and the 1.4.2.1 copy fixes. See the [release note](releases/1.5.0.0.md).

- (#83 part, decision D-9): profiles §3.3 reserves a personal-data section for `authenticated` and multi-user profiles (per-user export and deletion, retention, no personal data in logs), to be written before the first `authenticated` pilot.

- (#96, decision D-13): profiles §3.1 browser support: the current version of every modern HTML5 browser, obsolete versions unsupported; where a feature cannot work everywhere, the order is Chrome, Safari, Edge, Chromium, Firefox, Opera, with gaps and fallbacks listed in the architecture document.

- (#94, decision D-12): profiles §2.5 tiers the hosted operational mandates by exposure. A `public` deployment needs a connection pooler, a KV store for ephemeral state and bot protection; a `gated` one may use Postgres directly and keep ephemeral state there.

- (#84, decision D-10): C-19 is split into six separately checkable items, C-19a to C-19f; runner pinning (C-19e) gives reproducibility as its reason. The hub follows it: its CI pins `ubuntu-26.04`, `macos-26` and `windows-2025`.

- (#79, decision D-7): query expressions issued by MODEL code are `application` class, so the TP-3 exception path (C-27 with a C-46 equality test) stands; stated in compute TP-3, the coding core language classes and the SQL binding. Database functions, triggers and views stay `schema` class.

- (#78, decision D-6): profiles §3.1 states that iOS and Android ship as `native-shell` around the web application (standalone, offline-capable), with Swift and Kotlin as `platform-shell`; a native-UI mobile application needs an ADR. A draft stub binding may be declared before promotion, with its class minimums.

- (#82, decision D-8): new rule C-50, hub-prescribed variants are standing declarations in the adoption record (`standingVariants`) with an owner and a yearly review, not exceptions; SV-1 is device-durable forward-only migration (profiles §2.4, SQL binding). C-27 says expiry date in title and body. TS-7 restores the BL-2 shim allowances. The validator checks standing-variant entries.

- (#76, decision D-4): type-only exports beside a file's function do not count toward C-6 (BL-2); C-11 counts body lines without blank or comment-only lines (BL-1), and the TypeScript mechanism is `max-lines-per-function` max 22 with blank and comment lines skipped, shown by the `tests/typescript-rules/` fixture. File limits unchanged.

- (#77, decision D-5): tests take the class of the code they test; build scripts, generators and checkers are `tooling`; the role-mapping document lists paths per class. The TypeScript binding declares `application` and `tooling`, with a tooling section.

- (#86, decision D-11): adoption before code. A record may set `"preCode": true` with `"bindings": []`; the validator rejects it once a source file exists in the application repository.

- (#74, decision D-3): `hosted-durable` with `identity = none` is rejected by the validator and profiles §2.5 and §5; a single-owner deployment uses `seeded-owner` behind the access gate.

- (#72, decision D-2): adoption schema version 1 is accepted only for pins at or before 1.0.0.0; later pins need schema version 2, so the profile and memory-unsafe checks always run. ADR-0002 stays as written; the cutoff is the release that introduced version 2.

- (#71 step 5, decision D-1): the validator fails on a baseline-section citation outside the baseline rules page and history, and on a bare `§n` that is not a heading of the same page. Four bare references fixed (artifact contract, profiles, README, version meaning).

- (#71 step 4, decision D-1): README, the standards index, the architecture summary and the exceptions template no longer treat cited baseline sections as binding; the snapshots are history only, and the baseline rules page holds what the standards still use.

- (#71 step 3, decision D-1): the coding core, TypeScript and Rust bindings, profiles and version meaning cite baseline rules by `BL-n`; provenance-only baseline citations are removed, and the coding core status line keeps one derivation sentence. C-21 says a size baseline is never raised by an automated bump.

- (#71 step 2, decision D-1): new normative page `standards/baseline-rules.md`, rules BL-1 to BL-7, extracted from the v2.2 baseline sections the standards depend on and do not restate. Citations move to it in the next step.

- (#71 step 1, council F-2): bare section references to the baseline (C-16 check, profiles migration exception, profiles clock row) name the baseline; C-1 lists PURE-CORE as the core part of PURE with a lower file limit.

- (#85, council F-16): templates define `applicationCommit` as the commit the adoption was reviewed against, add a `datastore-ownership.json` template with the companion-page fields, and give the architecture template a datastores and access-classes section.

- (#89, council F-20): one example each for KR-4, KR-5 and KR-16: tracker references without links, what counts as navigation, and how Unreleased entries move at a tag.

- (#93, council F-24): C-2 states the import direction in "may import" sentences instead of arrows. Meaning unchanged (baseline §1: a layer imports only layers below it).

- (#90, council F-21): the durable-state model links the profile vocabulary relatively (profiles §1) instead of a 1.0.1.1 commit, and its open atomic-operation-scope question is tracked in PROJECT-CONTEXT.

- (#87, council F-18): governance/adoption.md states that a validator applies its own record rules to every pin; the documented clone checks a record with its pinned release's validator.

- (#88, council F-19): governance/adoption.md says to validate from a clone of the tag, and the validator's not-a-checkout error names that remedy.

## 1.4.2.0 — 2026-12-03

- Release 1.4.2.0, owner-approved 2026-12-03 (PR #111, decisions in #69): council fixes, LM-15, stricter adoption checks, Identity from the hosting environment. See the [release note](releases/1.4.2.0.md).

- (owner decision, docs/history/requirements/system-environment-and-io.md §3): profiles §3.6 `Identity` uses the hosting environment's authentication and authorization for `authenticated`; where it supplies none, well-regarded libraries, with Better Auth, CASL or casbin and argon2 as non-normative examples. No home-grown authentication or authorization.

- (#102): TypeScript binding C-3 also bans its restricted globals when reached through `globalThis`, `window` or `self`, with `no-restricted-properties`; the `tests/typescript-rules/` fixture covers it.

- (#75, council F-6): governance/adoption.md states the validator coverage as profiles §5 lists it. New hub checks: `checks[].requirement` names only rule IDs the standards define; `state none` requires `store none`; a C or C++ binding requires a `memoryUnsafe` entry in that language. The required-file list adds the standards index, durable-state model, artifact contract, knowledge records and ADRs 0002, 0003 and 0007.

- (#92, council F-23): new rule LM-15, untrusted content placed in prompts is labeled, delimited data that never grants tool authority, and model-proposed actions pass the same authorization as user requests.

- (#95, council F-26): the release workflow compares added or changed rule IDs with the release note, states the version component and why, and moves included CHANGELOG entries out of Unreleased at tagging. Earlier releases are not reclassified.

- (#80, council F-11): the profiles §3.6 `Store` contract is language-neutral (Postgres dialect, PGlite subset, schema-sourced row types); Drizzle moves to the TypeScript binding Toolchain.

- (#97, council F-29): profiles §3.6 port tables say "Hub default binding" for clock and identifiers, matching the statement below them that these libraries are hub defaults, not mandates.

- (#70, council F-1): `standards/README.md` holds the one index of standards pages, each with one status word (`normative`, `advisory`, `draft`, `navigation`), checked by the validator. README and AGENTS.md point to it instead of keeping their own lists. Knowledge records are `advisory`. Stale "not yet exported" text removed.

- (#81, council F-12): TypeScript binding C-3 bans `Math.random` with `no-restricted-properties`, because `no-restricted-globals` does not match members; fixture in `tests/typescript-rules/`. C-10 checks `scope-*` tests from the runner's listing, not a source search.

- (#73, council F-4): profiles §2.2.1 lock identity gives one retry rule per path. A starting session repeats from creating the directory; a resuming session repeats from its existence check, as Resume already said.

## 1.4.1.0 — 2026-12-03

- Release 1.4.1.0, owner-approved 2026-12-03 (PR #60, decided in #59): KR-16 decision changelogs. A changelog may record decisions before the first tag; one entry per decision, naming its issue and where the current statement lives without restating it; dated, with an optional time and numeric UTC offset. Advisory and forward only. See the [release note](releases/1.4.1.0.md).

## 1.4.0.0 — 2026-12-03

- Release 1.4.0.0, owner-approved 2026-12-03 (PR #44, decisions #45 to #56): ADR-0007 knowledge records. Advisory, forward-only rules KR-1 to KR-15: one source of truth, references by semantic name, decisions as a DAG, two-layer priorities, next-item selection; decision-question template. See the [release note](releases/1.4.0.0.md).

## 1.3.0.0 — 2026-12-03

- Release 1.3.0.0, owner-approved 2026-12-03 (PR #39): ADR-0006 one-way dependency. Normative text names no application; non-normative history moved to `docs/history/`; the adoption registry is retired, and applications check their own record with `validate.mjs --adoption`. See the [release note](releases/1.3.0.0.md).

## Before 1.3.0.0

The release sections for 0.1.0.0 to 1.2.2.0 are in [docs/history/changelog-before-1.3.0.0.md](docs/history/changelog-before-1.3.0.0.md).
