# Language and Runtime Portability

Status: Draft (branch `proposal/language-and-environment-scope`). Not normative until approved and released. Core-level standard alongside the [coding core](coding-core.md) and [delivery profiles](profiles.md).

Goal: an application can move from one language to another, and from one runtime environment to another, without redesigning its domain, its data or its tests. A language move replaces a binding (ADR-0003). A runtime move changes `packaging` or another profile dimension (ADR-0002, ADR-0005).

Rules are numbered `PT-n`. They add to the core rules and never weaken one. Departures are recorded under C-27. The design rules (§1) apply to every application now, within the scope each rule states; the procedure rules (§2) apply when a port is undertaken.

## 1. Design rules (apply now)

**PT-1 Portability scope is declared.** The architecture document names the components expected to stay portable, with their likely target languages and runtimes. Components not named are portable only at the cost of a rewrite. Check: architecture review.

**PT-2 Schemas have a language-neutral source.** Data-file schemas, document schemas, port contracts and query results are authored in [JSON Schema 2020-12](https://json-schema.org/draft/2020-12) (OpenAPI for HTTP contracts). Language validators (Zod, Malli, serde, Ajv, others) are generated from that source or hand-written and tested against it (C-14, C-15, C-30). This is mandatory at every cross-binding boundary and for every component named under PT-1, and recommended elsewhere, on the cutover below. Check: the schema source directory; a CI test that every validator accepts and rejects the same fixtures.

- **Cutover.** A boundary or schema in PT-2 scope is new or existing as of the application's adoption of the release that introduced PT-2.
  - New: it complies when introduced. This includes every boundary of a new application and of a component newly named under PT-1. A component is newly named when it is added to the PT-1 list after the application's adoption of the release that introduced PT-2; a component named at that adoption is existing, so its boundaries follow the two cases below.
  - Existing and changed: the first change to its schema or contract converts it, in the same pull request. A schema or contract change is any change to the set of values accepted or produced, or to their value semantics (PT-5), including a custom rule such as a Zod `.refine`. A change to validator code, tests or messages that leaves both unchanged does not trigger conversion.
  - Existing and unchanged: it may keep its language-specific source until a port of either side begins; conversion is the first step of that port (PT-10), before any new-language code.
  - Each existing boundary that has not yet converted is listed as a migration item in the architecture document's portability section (PT-1): the schema, its current source library and the trigger that will convert it. A migration item is not a C-27 exception: it needs no owner approval or expiry date, because the cutover rule allows it. Missing a trigger (changing an unconverted schema, or starting a port, without converting) is a departure and needs a C-27 exception. Check: review of the migration list against the diff.
- **Numeric kernel signatures are not JSON contracts.** WASM and native kernels that exchange typed numeric slices (CK-2, RS-4) declare element type, length and layout in the `Compute` port contract, with value semantics under PT-5 and precision under CK-4; JSON Schema covers only their JSON parameters and results.
- **The SQL schema owns persisted rows.** Row types keep the SQL schema as their source (SQL binding; profiles §3.2). For TypeScript applications the Drizzle table definitions are the authoring source; migrations generated from them are committed, and they are the language-neutral record a port starts from. A CI drift check keeps the two aligned: CI regenerates migrations from the table definitions and fails on any new or changed migration, and replays the committed migrations on an empty database and fails if the result differs from the table definitions (SQL binding, drift check). Validators generated from table definitions (for example `drizzle-zod`) satisfy PT-2 for rows. JSON Schema owns exchange and query-result contracts; a query-result or port projection identical to a row is generated from the SQL schema or cross-validated against it (C-30), so the two cannot drift. `jsonb` documents inside rows follow PT-2.
- **Rules JSON Schema cannot express are PURE rules.** Cross-field and other custom checks (Zod `.refine`, Malli `:fn`) are PURE validation functions named in the schema's `description` or a `x-rules` annotation, with PT-3 fixtures for each, so every language implements the same rule. Values JSON Schema cannot carry (dates, big integers, maps, sets) use their PT-5 wire forms (RFC 3339 strings, decimal strings, objects, arrays).
- **Validators agree on edge semantics.** Object schemas state `additionalProperties` explicitly; validators reject unknown keys unless the schema allows them, never silently drop them. Formats used for validation are listed and enabled in every validator (JSON Schema 2020-12 treats `format` as an annotation unless enabled). Integer ranges are declared (PT-5). Fixtures include unknown keys, format edge cases and range limits.
- **Validators run under the single-file security policy.** Where the Content-Security-Policy omits `'unsafe-eval'` (profiles §3.1), validators must not use run-time code generation. Zod uses release 4.4 or later, where `jitless` suppresses the eval probe ([Zod PR #5864](https://github.com/colinhacks/zod/pull/5864)), with `jitless` set before any schema is constructed: in a setup module imported before every schema module, or through `globalThis.__zod_globalConfig` in a script that runs before the bundle ([Zod PR #5889](https://github.com/colinhacks/zod/pull/5889)). A `z.config` call in the entry module's body is too late, because imported schema modules are evaluated first. Ajv uses standalone validation code generated at build time. Check: an e2e test against the built artifact under its real CSP that registers a `securitypolicyviolation` listener before navigation, runs valid and invalid input through each shipped validator, and finds no violation.

**PT-3 Behavior is specified by shared fixtures.** Conformance fixtures are required for:
- each component named under PT-1: its public PURE calculations (C-5), STATE transitions and query contracts;
- each cross-binding contract (C-30): both sides run the same fixtures.

A fixture is an input and expected output as a JSON file with `schemaVersion`, stored with the application and independent of any language. For a data-file handoff (a `tooling` or `analysis` binding writes files an application reads), the fixtures are valid and invalid sample data files that the validators on both sides accept and reject alike. Fixtures cover a component's public contract, not each internal function. Every implementation in scope runs the same fixtures, and they are the equivalence oracle for a port (PT-12). Outside this scope, ordinary C-22 tests suffice; an application with an empty PT-1 list and a single binding owes no fixtures. A component added to the PT-1 list, or a new cross-binding contract, gets its fixtures in the same change. Check: a fixture inventory against the PT-1 list and the cross-binding contracts; CI runs them.

**PT-4 Core code uses portable constructs.** PURE, STATE and DATA hold plain values (records or maps, arrays, strings, numbers, booleans), return errors as values (C-17) and keep data immutable (C-9). Domain logic does not depend on run-time code generation, reflection, prototype or class mutation, or language-specific dispatch that another binding cannot express. Macros are permitted when their expansion is ordinary code. Check: review; binding lint rules.

**PT-5 Value semantics are declared.** The application declares, for data crossing PURE boundaries and stored data:
- Numbers: integer width and overflow behavior; IEEE 754 binary64 for floating point unless declared otherwise; decimal types and rounding mode where money or exact decimals appear. Integers outside ±2^53 are serialized as strings so JavaScript can read them.
- Text: UTF-8; the Unicode normalization form ([UAX #15](https://www.unicode.org/reports/tr15/)) used for comparison and keys; collation through the mandated locale binding (C-43).
- Order and position: zero-indexing (C-16a); declared ordering invariants (C-48).
- Time and identity: UTC with [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339) at boundaries; [RFC 9562](https://www.rfc-editor.org/rfc/rfc9562) UUIDs (C-16).

Check: the declaration in the architecture document; tests include boundary values (PT-3 fixtures where PT-3 applies, C-22 tests elsewhere).

**PT-6 Interchange formats are language-neutral.** Persisted data, exports and cross-binding messages use [JSON](https://www.rfc-editor.org/rfc/rfc8259) with `schemaVersion`, Postgres rows, Apache Arrow or Parquet, or another open format recorded in the architecture document. Language-native serialization (Java serialization, Python pickle, EDN or Transit, language-specific binary formats) is permitted only inside one binding and never at a boundary or in stored data. One allowance: Transit or EDN may cross the Clojure–ClojureScript boundary inside one application, where both sides are built and released together; it never appears in stored data, exports, or contracts read by other applications. Check: review; boundary tests.

**PT-7 Runtimes differ only in port implementations.** Moving between runtimes changes `Store`, `Blobs`, `Files`, `Secrets`, `Jobs`, `Identity`, `Compute` and `LanguageModel` implementations (profiles §3.6), never PURE, STATE or DATA. Core code contains no runtime or platform checks. Platform code lives under platform-named directories. Check: the C-2 import rules; a search for platform checks in core directories.

**PT-8 Core dependencies have counterparts.** A library used by PURE, STATE or DATA either has a recorded counterpart in each likely target language from PT-1, or is reached through a PURE-facing interface owned by the application. Mandated bindings (C-25: date-time, identifiers, numerics, locale) record their counterpart per binding. Check: the dependency list in `DEPENDENCIES.md` with counterparts for PT-1 components.

**PT-9 Identifiers survive a port.** UI-object identifiers (C-18), test identifiers (C-22), rule numbers and query names are stable across implementations, so end-to-end tests and documentation carry over unchanged. Unchanged means the same scenarios, identifiers and assertions; the test driver (framework, runner or language) may change. Check: e2e tests run unchanged against the ported edition.

## 2. Porting procedure (apply when porting)

**PT-10 A port is an ADR.** The application records an ADR before work starts, stating: source and target (binding, packaging or other dimension); the components in scope; the reason; the approach (§PT-11); the equivalence criteria (§PT-12); the data impact (§PT-13); the rollback; and the retirement of the old implementation. Components in the ADR's scope that are not yet named under PT-1 are added to it, and receive PT-3 fixtures written against the old implementation, before the first port commit. Check: the ADR exists and is accepted before the first port commit.

**PT-11 Port one component at a time behind its port.** The default approach replaces one role-bounded component at a time behind its existing port, with old and new coexisting; C-30 governs the temporary boundary between them. A whole-application rewrite requires the ADR to state why incremental porting does not fit. Check: review against the ADR.

**PT-12 Equivalence gates the switch.** The new implementation:
- passes every PT-3 fixture for the components in scope;
- passes differential tests that run old and new on the same generated inputs (property-based) and compare results exactly, or within the declared tolerance for numeric kernels (CK-4);
- passes the unchanged end-to-end suite where a VIEW exists (same scenarios, identifiers and assertions; the driver may change; PT-9).

Traffic or users move to the new implementation only after the gate passes. Check: CI jobs named for the port.

**PT-13 Language ports do not change data.** Stored data, export formats and port contracts are unchanged by a language port. A port that needs a data or contract change becomes two releases: the data or contract change first, under its own migration rules (profiles §2.4, §2.5), then the port. Check: the schema diff in the port PR is empty.

**PT-14 Runtime moves follow the profile rules.** A runtime move that changes `packaging` creates a new edition (profiles §3.4) or a profile change. Data moves through versioned export and import. The profile is re-checked against the ports and store actually used (C-29), and the adoption record is re-issued. Check: the validator and architecture review.

**PT-15 Records follow the code.** The adoption record is updated in the same change that switches implementations: `bindings`, `profile`, `ports` and `memoryUnsafe` in the adoption record, and `.architecture-bindings.json`. Exceptions tied to the old implementation are closed or carried over explicitly. Check: review; the hub validator checks only the record's own fields, not that they match the code.

**PT-16 The old implementation is retired.** After the gate passes and one release ships on the new implementation, the old one is removed (C-20). Fixtures and the ADR remain. Check: dead-code checks; the ADR status is updated to complete.

## 3. Effect on existing bindings

- TypeScript, existing Zod applications (book-converter; OmniUnit only if it later names components under PT-1): conversion follows the PT-2 cutover, one schema at a time; at conversion the JSON Schema becomes the source; the existing Zod schemas are kept by hand and tested against the shared fixtures; `z.fromJSONSchema()` is not used while Zod marks it experimental. Zod 3 applications move to Zod 4 when they convert, since Zod 3 receives fixes only.
- TypeScript, new applications: JSON Schema source with either hand-written Zod tested against fixtures, or Ajv standalone validators and types generated from the schema (the apple-music pattern).
- Rust: shared schemas follow PT-2, with JSON Schema as the source and Rust types generated from it or validated against it.
- Clojure and ClojureScript: Malli schemas follow PT-2 in the same way; EDN stays inside one binding (PT-6).
