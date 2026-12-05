# Coding Standards: Language-Independent Core

Status: Normative from release 1.0.0.0 (ADR-0003, ADR-0004). Derived from the v2.2 baseline and the exported companion pages; from 1.0.0.0 this document governs and the baseline is history. The few baseline rules it relies on without restating are in [baseline rules](baseline-rules.md), cited as `BL-n`.

Each rule has a stable number `C-n`, an intent, and a check requirement. Bindings in `standards/bindings/` say how each rule is enforced in a given language. A binding may tighten a rule; weakening is an exception (C-27, BL-5).

## Terms

**I/O.** From release 1.8.1.0 (#114): any operation whose result is not fixed by its arguments, or that acts outside the process. I/O comprises:

- files and the filesystem;
- the network;
- datastores;
- the clock and timers;
- randomness, including identifiers generated from it and the cryptographic material drawn from it: keys, nonces, salts and random bytes;
- reading keys and other secrets from storage (C-31);
- cryptography other than hashing: encryption, decryption, signing and verification;
- the environment: variables, command-line arguments, and locale and platform queries;
- other OS calls: processes, signals and devices.

OS-level I/O is one kind of I/O. Rules and bindings refer to this list rather than restating it.

**Pure function.** From 1.8.8.0; restates the 1.8.5.0 term (#229). A pure function returns the identical result for identical inputs. Whether a function is pure is its developer's determination and responsibility. Developers are expected to know the concept, and wrongly identifying a function as pure is a bug like any other. By and large there are no automated checks. The cheap checks the bindings name stay, and no check runs an expensive analysis of each function. The rest is the developer's understanding.

Identical versus the same. From 1.9.2.0 (#254). "Identical" is stricter than "the same": an input is identical only if nothing has changed it between calls. If an input's state changes between calls, such as a hash table altered between them, it is not the identical input, and the result is not guaranteed to be the same. A pure function may be called with a mutable parameter, but then a later call's result may not be identical. A pure function makes no change to its own internal state, to hidden background state, or to its inputs; the signs Internal state, External mutable data and Changed inputs below name these. It also calls nothing that might change state, because then it could not promise identical results; that is the reason for the signs I/O, Overridable calls and Stateful inputs. So purity is easiest when every input is a scalar or is known to be unchangeable.

Signs of impurity. A function that shows any of these is not pure, unless its developer declares otherwise (below):

- **External mutable data:** it reads or writes mutable data it did not receive as input, such as a module variable, a mutable closure variable or a shared object. C-3 also forbids global mutable state in PURE and DATA.
- **Changed inputs:** it modifies data passed to it, meaning an argument or anything reachable from it.
- **I/O:** it performs [I/O](#terms), itself or through anything it calls. Purity is transitive: calling a function that is not pure makes the caller not pure.
- **No return value:** it returns nothing (`void`, `None`, unit).
- **Stateful inputs:** it takes an iterator, generator, cursor, stream or file handle, each of which moves its position when used. A method that changes its object's state counts too.
- **Overridable calls:** it calls a function that might be overridden, such as a method a subclass can override, or a module or global binding that can be reassigned.
- **Deliberate throws:** it uses an explicit `throw` or `raise`. A pure function that can fail returns a typed result instead (C-17).
- **Allocation:** it allocates memory, which includes returning a newly allocated value, such as a new record, object, array or map, an object literal, `new`, `malloc`, or the result of `map` or a copy.
- **Internal state:** it keeps state between calls. Memoization, as Clojure's `memoize` does it, is internal state. A cache can be unobservable in a functional language with immutable values, but that guarantee does not carry over to other languages. In every language, a memoizing function in PURE or DATA needs a C-27 exception. Proposed for 1.9.4.0 (#268), any cache also needs the measured benefit that C-52 requires.

Not signs of impurity:

- returning a scalar, which returns the same value each time; strings and immutable byte sequences count as scalars, so a hash that returns its digest stays pure (see hashing below);
- how the language runtime returns a value, such as boxing, a heap cell or a register;
- a stack overflow;
- for the most part, division by zero.

Inputs. Read-only arrays, maps and similar structures are acceptable inputs. Marking a parameter read-only does not make a function pure; it only promises that the function does not change that structure. If a caller or another holder changes an input outside the function, that is the consumer's problem, because the changed value is not the same input. Outside functional languages, taking and returning only scalars is a safe habit, not a requirement. Clojure and Haskell enforce immutable values themselves. In a language that does not guarantee immutable values, a function that takes a class instance (an object with methods), a pointer or a mutable reference is treated as not pure by default (from 1.8.5.0). Bindings say how their language's types map to these cases.

Declaration. The developer may declare a function pure, which overrides a sign. The declaration is a marker comment next to the function, in the form the binding defines (for example `// pure: <reason>`), and it gives the reason. The fixed form lets review and checkers find every declaration. The declaration is reviewed like any other code and is not a C-27 entry. A wrong declaration is a bug like any other.

Hashing is the one cryptographic operation that can be pure (from release 1.8.3.0). A hash is pure when it takes its input as values: a byte sequence, or a segment and the accumulated state from the previous segment, starting from the initial state. Looping over segments and carrying the state forward returns the same digest for the same bytes. HMAC, a keyed hash of the same accumulator form, is pure too. Encryption, decryption and signing functions are not pure: they keep internal state that is not exposed as an accumulator, so the same input can return a different value on each call. They are I/O and are reached through a port (C-4). A hash interface that reads its own input from a file or stream performs I/O in the reads, not in the hash. Feeding a pure hash from an I/O buffer keeps the hash pure: each call receives new contents.

## A. Structure and roles

**C-1 Every module has exactly one role.** Roles: VIEW, CONTROLLER, STATE, PURE, DATA, PLATFORM-PURE, PLATFORM-AMBIENT, MODEL, REMOTE. PURE-CORE is the part of PURE that the role-mapping document names as its core; it follows every PURE rule, with a lower file limit (C-12). The role is recorded in the application's role-mapping document against responsibility-named directories or crates; layer-named directories are not imposed (hub AGENTS contract).
Check: tool-checked by directory or header convention.

**C-2 Imports flow in one direction.** A role may import the roles below it and never one above it: VIEW may import CONTROLLER, STATE and PURE; CONTROLLER may import STATE and PURE; STATE may import PURE; PURE imports none of them; PURE and DATA import nothing with effects; PLATFORM-AMBIENT, MODEL and REMOTE are reached only from CONTROLLER through typed ports.
Check: tool-checked import-boundary rule.

**C-3 Pure modules perform no I/O.** PURE and DATA modules perform no [I/O](#terms) and hold no global mutable state. Their functions are [pure functions](#terms), as their developer determines (from 1.8.5.0; term restated in 1.8.8.0). Values that come from I/O, such as time, random values, keys and nonces, are passed in as parameters or reached through ports (C-4).
Check: tool-checked (forbidden identifiers or imports) plus review.

**C-4 Platform facilities are ports.** Storage, blobs, files, secrets, jobs, identity, compute backends, language-model services, clock, randomness (including key and nonce generation), cryptography other than hashing, and identifiers are accessed through typed interfaces with swappable implementations per delivery profile (profiles §3.6).
Check: review-checked; import rule in C-2 covers the mechanism.

**C-51 Data I/O is asynchronous where the platform offers it.** From release 1.8.2.0 (#115). Ports that move data (storage, blobs, files, the network, datastores and language-model services; C-4) expose asynchronous operations wherever the language and platform offer an asynchronous form, so that a slow read or write blocks neither a VIEW's thread nor a request handler. A data I/O port may be synchronous where the platform has no asynchronous form, or where blocking harms nothing, such as a command-line tool or build script reading its inputs. The architecture document lists each synchronous data I/O port with its reason; from 1.9.0.0 the list is the application's `sync-ports.json` ([template](../templates/sync-ports.json)), which the architecture document names and the binding's lint configuration reads. Clock, randomness and identifier ports are not data I/O and may be synchronous.
Check: review-checked against the port list (`sync-ports.json` from 1.9.0.0); bindings may add a lint rule, and a binding's per-port overrides are built from that list.

**C-5 Domain calculation is single-sourced.** A rule or formula appears in one PURE module. Views and controllers never recompute it.
Check: review-checked; duplicate-detection tooling where available.

**C-6 One export per file**, subject to the allowances in BL-2. Type-only exports beside the file's function (its parameter, result or error types) do not count toward the one. Names and directories identify domain responsibility; generic shape names (`lib`, `utils`, `helpers`, barrels) are prohibited by default.
Check: tool-checked where the language allows; otherwise review.

## B. State

**C-7 Mutable state is classified.** Each piece of state is one of: UI-transient, session, durable, derived. Derived state is recomputed, never stored.
Check: review-checked against the STATE module inventory.

**C-8 State changes go through STATE.** No module outside STATE mutates shared state; VIEW and CONTROLLER request changes.
Check: tool-checked where the language permits (readonly types, ownership); otherwise review.

**C-9 Data values are immutable by default.** Transformations return new values. Where the language enforces ownership or immutability natively, this rule is satisfied by the language.
Check: enforced-by-language or tool-checked.

**C-10 Scoping is a domain invariant.** Filters that restrict data to a user, library or session live in STATE or PURE and are unit-tested there. Storage-layer security is additional, never the sole mechanism.
Check: tool-checked by the presence of named tests; review.

**C-52 Memoization needs measured benefit.** Proposed for 1.9.4.0 (#268). Memoization and hand-written caches of computed results are rarely used. Caching overhead (building keys, lookup, memory, invalidation) is frequently more expensive than repeating the call ("premature optimization is the root of all evil"; Knuth, 1974). Recomputing is the default, as C-7 already says for derived state. A cache is added only where a measurement shows it is faster for the application's real inputs. The measurement is recorded with the workload or inputs, the time with and without the cache, the tool and the date. In PURE and DATA a cache is also internal state (Pure function, Internal state sign), and the measurement goes in its C-27 exception. Elsewhere it goes in the architecture document. A cache whose measurement no longer holds is removed.
Check: review-checked for the recorded measurement. In PURE and DATA the binding's memoizer lints (C-3) find library memoizers; hand-written caches are found in review.

## C. Granularity

**C-11 Function size.** Exported function bodies are limited to 20 lines, counted as BL-1 counts them (body lines, not counting blank lines or comment-only lines) and with its VIEW markup allowance; the binding sets the parameter limit (default 4).
Check: tool-checked.

**C-12 File size.** Role-specific file limits per BL-3; there is no single universal limit. Generated data files are exempt and marked.
Check: tool-checked.

**C-13 No deep nesting.** Maximum nesting depth as set by the binding (default 3). Early return over nested conditionals.
Check: tool-checked.

## D. Data

**C-14 Data is external to code.** Reference data, lookup tables and copy live in data files with a declared schema, not in source. Data files are validated at build time. Data files and configuration files default to JSON with a JSON Schema (from 1.8.6.0). When JSON does not fit the data, or a consumer requires another format, the order of preference is XML, CSV, XLSX. The architecture document records each such format and its reason. HTML5 stays the format for browser documents.
Check: tool-checked schema validation.

**C-15 Boundaries validate.** Every value entering from outside the process (network, storage, file, user input) is validated against a schema before use. Documents carry a `schemaVersion`.
Check: tool-checked at the port layer; review.

**C-16 Identifiers and time.** Identifiers are UUIDs (v7 where ordering matters). A link between records, or from a record to a subset inside the data, uses a UUID or a unique semantic symbol: a stable name declared unique in its schema (from 1.8.6.0). A link never uses a position, index or display text. Identifiers the application generates stay UUIDs. Timestamps are stored in UTC with explicit offsets at boundaries. Counting and indexing follow C-16a.
Check: tool-checked by the mandated binding (BL-7); the uniqueness of semantic symbols by schema validation (C-14); links by review.

**C-16a Everything is zero-indexed.** Rows, keys within a row, stack levels, registers, panes and any other ordered sequence, in code, data and task descriptions; where a description gives both position and name they must agree under zero-based counting.
Check: review; tests where indices are data.

**C-17 Errors are values across role boundaries.** A function that can fail returns a typed result; exceptions or panics do not cross from one role to another. Unrecoverable failures terminate at the entry point with a message.
Check: tool-checked where the language supports it; review.

**C-45 Data may name a function; a validated registry resolves it.** A data entry that needs computation declares a function name resolved against one code-side registry; schema validation rejects unknown names. Data never contains code; code never contains the table of which entries use which function. (data-layer page)
Check: tool-checked schema plus registry test.

**C-46 Redundant representations are proven equal.** Where an entry carries two forms of the same fact (a factor and a function, a cached value and its source), a test asserts equality; consumers may then use either.
Check: tool-checked.

**C-47 Entries that break an assumption carry an explicit marker.** Consumers exclude by predicate on the marker; absence of a flag is never relied upon.
Check: review; schema requires the marker field.

**C-48 Ordering invariants are declared and independently tested.** Where array order is semantic, a test computes the expected order from the data and compares, with a short explicit exemption list. New entries are inserted in sorted position.
Check: tool-checked.

**C-49 Non-obvious domain values cite a source on the entry.** "Non-obvious" is anything other than a direct definition or a mathematical identity. Prefer primary sources (standards bodies, gazettes, law) over aggregators; when the primary is unreachable cite the aggregator and record the blocker; never cite a primary that contradicts the value. (localization page, "Source citation for domain values")
Check: review checklist; the application renders every citation where it has a sources view.

## E. Interface identifiers

**C-18 Stable UI-object identifiers.** Every interactive or tested element carries a stable identifier following BL-4; identifiers are referenced from tests by name, never by structure. Platform mapping and accessibility rules: [views and accessibility](views-and-accessibility.md).
Check: tool-checked in tests.

## F. Enforcement

**C-19 Build-time gating.** Seven items, each checked on its own (D-10):
- **C-19a Gate.** Type check, lint, format, tests, schema validation, dead-code and size checks run in CI and block merge. Warnings are errors. Check: CI configuration; branch protection requires the job.
- **C-19b Checkers read the AST.** Checkers operate on the language AST; regex is permitted only for JSON, Markdown and the built artifact. Check: review of each custom checker.
- **C-19c Failures name their rule.** Every checker failure message names the core rule or section it enforces, and the checker's header links to the document. Check: a failing fixture per checker shows the message.
- **C-19d Whole-application scope.** Enforcement covers the whole application, widest where violation is most likely (views, controllers), never only the already-compliant layer. Check: checker include paths reviewed at adoption.
- **C-19e Pinned runners.** CI runner images are pinned to a named version, not a floating `latest` alias, so that the gate is reproducible: a runner change cannot fail or alter it without a reviewed commit. Each pin carries a review note. Check: no `-latest` label in CI configuration.
- **C-19f Unexpressed rules are recorded.** Rules a checker cannot yet express are recorded as a named lint plan, a `TODO(C-n)` marker or a failing test, not left to convention. Check: review.
- **C-19g Standard tools and helper languages** (from 1.8.6.0). Setup and compilation use standard CI tools. Helper tools, such as build scripts, generators and custom checkers, are written in the application's binding language or in Python (`tooling` class). Shell is invocation glue only, as the Python binding states. Check: review.

**C-20 No dead code.** Unused exports, dependencies and files fail the build.
Check: tool-checked.

**C-21 Size budget.** Delivered artifacts are small enough for their delivery profile. Each delivered artifact has a committed size baseline, and growth beyond the regression threshold (gzip > baseline × 1.05 unless the binding states otherwise) fails CI until a reviewed re-baseline records the cause; a baseline is never raised by an automated bump. Absolute size targets are guidance, not gates.
Check: tool-checked.

## G. Testing

**C-22 Tests target behavior through public interfaces.** PURE modules have unit tests; CONTROLLER and STATE have tests through ports with fake implementations; VIEW has identifier-based tests. Test names carry the identifier of the rule or feature under test.
Check: review; coverage thresholds set by the binding.

**C-23 Determinism.** Tests inject every [I/O](#terms) source the code under test uses, including time, randomness, keys and nonces. No network in unit tests.
Check: tool-checked by C-3 mechanisms.

## H. Dependencies and licensing

**C-24 Maintained libraries over home-built code** when size and complexity stay within budget. Known-good bar, a preference rather than a gate: a release within 12 months, broad adoption (>100k weekly downloads or clearly canonical in its niche), and a permissive license (MIT, BSD-2-Clause, BSD-3-Clause, Apache-2.0, ISC) or an accepted weak-copyleft license under C-26 (EPL-1.0, EPL-2.0). A library that misses any part of the bar may be used with a one-line justification in its dependency entry. License acceptance itself is decided by C-26. Size guidance, not a gate: shipped runtime libraries aim for ≤ 5 kB gzip each and ≤ 20 kB gzip cumulative per release for HTML5 targets; a larger library is justified in its one-line entry; build-only tooling ships 0 bytes. The C-21 regression check is the gate. Reject a library that duplicates what the language, framework or bundler already provides; prefer libraries that shrink existing code. Each dependency is justified in one line.
Check: review plus the C-21 gzip delta.

**C-25 Mandated bindings.** Where the hub mandates a library for a concern (time, identifiers, numerics), applications use it or hold a recorded exception (BL-7). The application records its mandated bindings in `.architecture-bindings.json` (profiles §3.6).
Check: an application-local command, declared in the adoption record's `checks[]`, that compares `.architecture-bindings.json` with the code; otherwise manual review. The hub validator does not check this rule.

**C-26 Licensing.** Dependencies have licenses compatible with the application's license; a license inventory is generated at build. This is the license gate: a dependency whose license is incompatible, or missing from the inventory, blocks merge.
- Eligible without separate approval, subject to all license terms (for example keeping copyright and license notices): the permissive licenses named in C-24.
- Accepted weak copyleft: [EPL-1.0](https://www.eclipse.org/legal/epl-v10.html) and [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/), used by Clojure, ClojureScript and much of their ecosystem. Duties ([EPL-1.0 §3](https://www.eclipse.org/legal/epl-v10.html); EPL-2.0 §3): copyright notices are kept. A shipped artifact containing EPL code in object form (compiled JVM classes or compiled JavaScript) may be distributed under the application's own license if that license, or a notices file shipped with it, complies with the EPL, disclaims warranties and excludes liability on behalf of the EPL contributors, states that any terms differing from the EPL are offered by the distributor alone, and states that the EPL source is available and how to obtain it. EPL code distributed as source carries the EPL text, and modified EPL code is distributed under the EPL. Application code that uses an EPL library without modifying it stays under the application's license.
- Other compatible licenses (for example MPL-2.0, OFL-1.1 for fonts, CC-BY-4.0 for data) are accepted when the inventory records their duties and the application meets them.
Check: tool-checked.

## I. Process

**C-27 Exceptions have an owner and an expiry.** Every departure from a rule is recorded in the application's exceptions document (named by `exceptionsDocument` in the adoption record; `EXCEPTIONS.md` by default) with rule number, reason, owner and expiry date (BL-5). A variant the hub itself prescribes is not an exception (C-50).
Check: an application-local command, declared in `checks[]`, that matches inline suppressions to exception entries and flags past expiry dates; otherwise manual review. The hub validator does not check this rule.

**C-50 Hub-prescribed variants are standing, not exceptions.** Where the standards prescribe a variant of a rule for a profile or binding, an application that uses it declares the variant in its adoption record (`standingVariants`): the variant's `id`, an `owner` and a yearly `reviewOn` date. Like a binding (BL-7), a standing variant is reviewed, not expired, and it is not entered in the exceptions document. From 1.5.0.0 (D-8). The variants:
- **SV-1 Forward-only migrations for `device-durable`.** Migrations ship with the application, run at launch and are forward-only, with backup before migrating and restore on failure (profiles §2.4). Replaces the hosted rule of up and down migration blocks. Applies only to `state = device-durable`.
Check: the hub validator checks each entry's fields, that its `id` is a variant defined here, and the variant's own condition.

**C-28 Documentation style.** Rules are imperative, one idea per sentence, with the check stated. Agent instruction files contain directives only; rationale lives in ADRs.
Check: review.

**C-29 Delivery profile is declared** (profiles §5) and matches the ports and store actually used.
Check: validator for declaration; architecture review for match.

## J. Boundaries and secrets

**C-30 One schema source per cross-binding boundary.** Where code in two bindings exchanges data (shell↔web message port, WASM↔host, SQL↔application, analysis output→application data), one side owns the schema and the other is generated from it or validated against it. The boundary is a port (C-4). The source is language-neutral where [portability](portability.md) PT-2 applies.
Check: review-checked; generated artifacts diffed in CI where applicable.

**C-31 No secrets in code, configuration, logs or fixtures.** Secrets reach code only through the `Secrets` port or an injected runtime environment. Signing keys and store credentials used by tooling are read from the environment or an OS keychain at run time. CI runs a secret scanner.
Check: tool-checked (secret scanner); review.

## K. Localization

Derived from the v2.2 baseline's localization rules, which this section restates in full ([provenance](../docs/history/sources/README.md), history). Applies when the application's profile declares `localization.scope` other than `none` (profiles §1, §3.8). Rules are grouped by localization class.

Language class (`scope` includes `language`):

**C-32 One fallback chain.** `requested locale → base locale → raw key`, nothing further. Every reachable string exists as a key in the base locale. (15.1)
Check: tool-checked integrity test.

**C-33 Adding or removing a language is one all-files change.** The locale joins the canonical supported list and every translation domain gains a complete file in the same change; removal removes all of them. Renames and removals of keys are same-change, all-locale. (15.2, 15.9)
Check: tool-checked (list versus files; key-set test).

**C-34 Variants carry only the delta**, merged by the single shared cascade-resolve function. Duplicate values in a variant file are defects. (15.3)
Check: tool-checked.

**C-35 Key sets are shape-identical across locales** before any build-time pruning. (15.4)
Check: tool-checked integrity test.

**C-36 Translation domains are a declared closed set.** The application declares its domains (for example, interface strings and entity display names). Adding a domain amends the declaration first. (15.5, generalized from "exactly two")
Check: validator reads the declaration; review.

**C-37 Symbols and notation are never translated.** Unit, element, and SI or international notation stay canonical in every locale; only display names translate. (15.6)
Check: review; tool-checked where symbol tables exist.

**C-38 Display-name keys are global.** The same key resolves identically everywhere, so two entities must not share a base-language display name; collisions take a parenthetical qualifier that translates as part of the name. (15.7)
Check: tool-checked uniqueness test.

**C-39 Dead-key guard.** Every display-name key corresponds to a current entity, a title-cased base value, a key referenced by code through the translate functions, or a prefix-generated name, enforced against a committed allowlist. (15.8)
Check: tool-checked.

**C-40 Source locale files stay complete; the delivered artifact may be pruned.** Pruning drops only entries that resolve identically through fallback, runs at build only, and is coupled to the fallback chain so the two change together. (15.10)
Check: tool-checked build step plus a test that pruned output resolves identically.

**C-41 RTL treatment.** Layout stays LTR by default; only text runs honor natural direction; compound displays keep canonical order; numbers in RTL runs render in Latin numerals unless the user opts in; the RTL locale set lives in one place. (15.12)
Check: review; e2e test where a VIEW exists.

Numeric class (`scope` includes `numeric`):

**C-42 Numeral system is an independent preference.** Locale controls translated text; the numeral system is a separate preference resolved in the formatting layer, defaulting to Western Arabic; overrides never live in locale data. (15.11)
Check: tool-checked (no numeral data in locale files); review.

**C-43 Locale-sensitive formatting goes through the mandated binding** with the locale and numeral preference injected. PURE code never reads ambient locale (`navigator.language`, process locale). Applies to numeric and date/time classes. A separate PLATFORM-PURE mapping is optional: a PURE module that takes locale and numeral preference as parameters and calls the mandated binding satisfies this rule without a role split.
Check: tool-checked by C-3 mechanisms plus the mandated-binding check.

Date/time class (`scope` includes `datetime`):

**C-44 Reserved.** No application yet declares this class. Until a concrete case, C-43 applies and calendar or time-zone behavior is treated as domain data under C-14, not as localization.

Not adopted into the core: baseline 15.13 (notation conventions in reference text) is an application content convention under C-14 and stays in the application's standards document.

## Language classes

Bindings declare a class (ADR-0003 §0): `application`, `platform-shell`, `tooling`, `analysis`, or `schema`. Domain calculation found outside `application` is a violation remedied by porting, not by exception (ADR-0003 class boundary trigger). Query expressions issued by MODEL code are `application` class, not `schema`: a per-row formula evaluated in such a query follows TP-3 (a C-27 exception with a C-46 equality test), and database functions, triggers and views stay `schema` class (D-7). The class fixes which rules are mandatory, advisory, or not applicable. Intent is constant across classes; obligation varies.

| Rule group | application | platform-shell | tooling | analysis | schema |
|---|---|---|---|---|---|
| A Structure and roles (C-1–C-6, C-51) | mandatory | C-2, C-3 mandatory; roles limited to PLATFORM-AMBIENT and entry; others advisory | advisory | not applicable | not applicable (C-5: no domain calculation in database functions) |
| B State (C-7–C-10, C-52) | mandatory | C-8, C-9, C-52 mandatory; C-10 where data is scoped | advisory; C-52 mandatory where the tool's run time matters | not applicable | not applicable (scoping belongs to the application layer; hosted-only RLS is a profile rule, not a schema obligation) |
| C Granularity (C-11–C-13) | mandatory | advisory | advisory | advisory | advisory (one migration per change) |
| D Data (C-14–C-17, C-45–C-49) | mandatory | C-15, C-16, C-17 mandatory | mandatory | C-14, C-16, C-49 mandatory; C-17 as exit codes | mandatory; C-17 as transactional migrations; C-45–C-48 where seed data applies |
| E Identifiers (C-18) | mandatory where a VIEW exists | mandatory where a VIEW exists | not applicable | not applicable | not applicable |
| F Enforcement (C-19–C-21) | mandatory | C-19 mandatory; C-21 for shipped bundle | C-19, C-20 mandatory | C-19 as reproducibility run | C-19 (migrate up on empty and on previous release in CI) |
| G Testing (C-22–C-23) | mandatory | C-22 for ports; C-23 mandatory | C-23 mandatory; C-22 advisory | C-23 mandatory (seeded, recorded inputs) | C-22 for constraints and functions |
| H Dependencies (C-24–C-26) | mandatory | mandatory | mandatory | C-26 mandatory; pinned environment | C-25 (dialect subset) |
| I Process (C-27–C-29, C-50) | mandatory | mandatory | C-27 mandatory | C-27 mandatory | C-27, C-29 (profile migration rules) |
| J Boundaries and secrets (C-30–C-31) | mandatory | mandatory | mandatory | mandatory | mandatory |
| K Localization (C-32–C-44) | mandatory for declared scope | C-43 where the shell formats anything; otherwise not applicable | not applicable (tooling output is not localized) | not applicable | not applicable (locale data is DATA, not schema) |

Rule sets outside this document apply by class as follows. Each set's own text governs where it is narrower.

| Rule set | application | platform-shell | tooling | analysis | schema |
|---|---|---|---|---|---|
| [Memory-unsafe code](components/memory-unsafe-code.md) (MU) | by kind of code (MU-1b) | by kind of code | by kind of code | by kind of code | not applicable |
| [Compute](components/compute.md) (CK, NN, GR, VC, TP) | mandatory for compute components | CK-2, CK-6 for a `Compute` implementation the shell provides | NN-1–NN-3, NN-5, NN-6, CK-4, CK-7, CK-8 for training and artifact production | as tooling | TP-4 for views and other queries defined in the schema; TP-3 applies to queries issued by MODEL code, which are `application` class |
| [LLM services](components/llm-services.md) (LM) | mandatory where the `LanguageModel` port is used | LM-11 for key storage | LM-3, LM-4, LM-5, LM-10–LM-12 where tooling calls a hosted model | as tooling | not applicable |
| [Portability](portability.md) (PT) | mandatory | PT-7; PT-2, PT-3 at its cross-binding contracts | PT-2, PT-3, PT-6 for output crossing into an application | as tooling | PT-2 row rules, PT-3 query contracts, PT-6 |
| [Views and accessibility](views-and-accessibility.md) (VW, AX) | where a VIEW exists; AX-9 for `os-tool` | where the shell renders UI | not applicable | not applicable | not applicable |

PT-2 and PT-3 apply to both sides of every cross-binding contract (C-30), whatever the class.

Code inside an application's repository takes a class by what it does, not by where it lives (D-5):

- Test code takes the class of the code it tests: tests of `application` code are `application`, and tests of a build script are `tooling`.
- Build scripts, release scripts, code generators, and custom lint or architecture checkers are `tooling`, whatever language they are written in.
- The role-mapping document lists the paths of each class, for example `src/**` as `application` and `scripts/**` and `tools/**` as `tooling`.


Each binding file declares its class and lists every `C-n` with one of: `enforced-by-language`, `tool-checked <tool>`, `review-checked`, `advisory`, `not-applicable <reason>`.
