# TypeScript Binding

Status: Normative from release 1.0.0.0 (ADR-0003). Extracted from the v2.2 baseline without change of meaning. Applies to browser and Node TypeScript, including Tauri frontends.

Class: `application`, `tooling`. Applicability follows the [coding core](../coding-core.md) column for each class. The rule matrix is for `application`; the tooling section below states where `tooling` differs.

## Toolchain

- Compiler: `tsc` with `strict: true`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `verbatimModuleSyntax`.
- Lint: ESLint flat config with `typescript-eslint` (strict-type-checked), an import-boundary plugin (`eslint-plugin-boundaries` or `eslint-plugin-import` with zones), `eslint-plugin-unicorn` selected rules.
- Format: Prettier, default configuration unless the application records otherwise.
- Tests: Vitest; `@testing-library/dom` for VIEW tests.
- Schema: Zod at ports (C-15) and for data files (C-14). Where [portability](../portability.md) PT-2 applies, JSON Schema is the source and Zod schemas are kept by hand and tested against shared fixtures, or Ajv standalone validators are used; Under the single-file CSP, Zod is 4.4 or later with `jitless` set before any schema is constructed (PT-2). Database row validators stay generated from the Drizzle schema.
- Store: Drizzle with the Postgres dialect, used within the PGlite subset (profiles §3.6 `Store`); row types and validators are generated from the Drizzle table definitions (C-30, portability PT-2).
- Dead code: `knip`.
- Size: `size-limit` or an equivalent gzip check (C-21).
- Licenses: `license-checker-rseidelsohn` or equivalent inventory (C-26).

## Rule matrix

| Core | Status | Mechanism |
|---|---|---|
| C-1 | tool-checked | Responsibility-named directories mapped to roles in the application's role-mapping document (`roleMappingDocument`); the boundaries plugin element types are generated from that mapping, never from layer-named folders |
| C-2 | tool-checked | Boundaries plugin rules keyed by role: PURE and DATA import only PURE/DATA; PLATFORM-AMBIENT, MODEL, REMOTE imported only from CONTROLLER |
| C-3 | tool-checked | `no-restricted-globals` (`Date`, `fetch`, `localStorage`, `crypto`, `performance`), `no-restricted-properties` (`Math.random`, and each of those globals on `globalThis`, `window` and `self`), and `no-restricted-imports`, scoped to PURE and DATA directories via overrides. `no-restricted-globals` matches identifiers only, so a member such as `Math.random` or `globalThis.fetch` needs `no-restricted-properties`; the fixture in `tests/typescript-rules/` shows both. Cryptography (from 1.8.4.0): `@typescript-eslint/no-restricted-imports` as in `tests/typescript-rules/c3-crypto-config.mjs` allows only `createHash`, `createHmac`, `hash`, `getHashes` and `timingSafeEqual` from `node:crypto` (type-only imports allowed; default and namespace imports flagged), and bans the cipher and signing packages `@noble/ciphers`, `@noble/curves`, `@noble/post-quantum`, `tweetnacl`, `libsodium-wrappers`, `node-forge` and `jose`; hash-only packages such as `@noble/hashes` stay allowed. Pure functions (from 1.8.5.0): `no-param-reassign` with `props: true`, and the memoizing imports, as in `tests/typescript-rules/c3-purity-config.mjs`, which merges them with the cryptography imports into one `@typescript-eslint/no-restricted-imports` entry; the rest of the [pure function](#pure-functions-c-3) rules are review-checked. Environment and Node I/O (from 1.8.7.0): `no-restricted-globals` and `no-restricted-properties` add `process`, which covers `process.env` and `process.argv`. The restricted imports ban the Node built-in I/O modules with and without the `node:` prefix: `fs`, `fs/promises`, `net`, `http`, `https`, `http2`, `dgram`, `dns`, `dns/promises`, `tls`, `child_process`, `os`, `readline`, `cluster`, `worker_threads`, `process` and `sqlite`. Type-only imports are allowed, and value modules such as `node:path` and `node:url` stay allowed. `tests/typescript-rules/c3-config.mjs` merges every C-3 list into one entry per rule, because ESLint keeps only the last entry for a rule name. Explicit allocation (from 1.9.0.0): `no-restricted-syntax` on `NewExpression` flags `new` in PURE and DATA, a sign of impurity; a function that keeps it disables the rule on that line with a `pure: <reason>` reason. Where the C-51 `no-restricted-syntax` selectors also apply to a path, the two selector lists are merged into one entry. The `crypto` global ban is stricter than C-3: it also blocks `crypto.subtle.digest`, a pure hash, in PURE and DATA (a binding may tighten a rule) |
| C-4 | review-checked | Port interfaces are declared in a CONTROLLER-role module named for the capability; implementations are PLATFORM-AMBIENT, MODEL or REMOTE modules per the role mapping |
| C-51 | tool-checked | `@typescript-eslint/no-restricted-imports`, `no-restricted-globals` and `no-restricted-properties` as set out in [Synchronous data I/O](#synchronous-data-io-c-51), on by default where blocking can harm; `@typescript-eslint/no-floating-promises` for un-awaited promises. Review-checked: `require()`, dynamic `import()` and synchronous `XMLHttpRequest` |
| C-5 | review-checked | Architecture review item |
| C-6 | tool-checked | `import/no-default-export`; one-export rule counting value exports only (`export type` and `export interface` are not counted); `no-restricted-imports` on `lib`, `utils`, `helpers`, barrel paths |
| C-7 | review-checked | STATE module inventory in `ARCHITECTURE.md` |
| C-8 | tool-checked | `readonly` on exported state types; mutation only through STATE functions; `no-param-reassign` |
| C-9 | tool-checked | `readonly` types, `as const`, `prefer-readonly-parameter-types` where practical; persistent structures not required |
| C-10 | tool-checked | Tests named `scope-*` must exist for every user-owned entity; checked in CI against the test runner's listing (`vitest list`), not by searching source |
| C-52 | review-checked | Proposed for 1.9.4.0 (#268). Review finds each cache and its recorded measurement: in the C-27 exception in PURE and DATA, in the architecture document elsewhere. In PURE and DATA the C-3 lints flag library memoizers (the memoizer imports and the `.memoize` member); hand-written caches (a `Map` or object keyed by arguments) are found in review. |
| C-11 | tool-checked | `max-lines-per-function` with `max: 22`, `skipBlankLines: true`, `skipComments: true` on exported functions: ESLint counts the signature and closing brace, so 22 is BL-1's 20 body lines for a one-line signature, and a longer signature counts against the limit. `max-params: 4`. Fixture in `tests/typescript-rules/` |
| C-12 | tool-checked | `max-lines` per role via ESLint overrides: PURE-CORE 100, PURE 150, STATE 150, CONTROLLER 150, PLATFORM-PURE 100, PLATFORM-AMBIENT/MODEL/REMOTE 150, VIEW 250 with an 80-line markup cap (core page, 2026-10-27); generated data exempt |
| C-13 | tool-checked | `max-depth: 3`, `complexity: 10` |
| C-14 | tool-checked | Schemas in `data/schemas/`; build script validates `data/**/*.json` with the boundary validator (Zod by default; where PT-2 applies, Zod tested against the JSON Schema fixtures or Ajv standalone) |
| C-15 | tool-checked | Every port method parses with the boundary validator (Zod by default; where PT-2 applies, Zod tested against the JSON Schema fixtures or Ajv standalone; Drizzle-generated validators for rows); `schemaVersion` literal in every document schema |
| C-16 | tool-checked | Bindings per `.architecture-bindings.json` (the application's date-time library; `uuid` v7, the hub default, where identifiers are generated); `no-restricted-globals` on `Date` outside PLATFORM-PURE |
| C-17 | tool-checked | `Result<T, E>` type from a responsibility-named result module; `@typescript-eslint/only-throw-error`; `no-throw-literal`; throwing allowed only inside PLATFORM-AMBIENT adapters and the entry point |
| C-18 | tool-checked | `data-testid` naming rule; tests use `getByTestId` only |
| C-19 | CI | `tsc --noEmit`, `eslint --max-warnings 0`, `prettier --check`, `vitest run`, schema validation, `knip`, size check; custom checkers written against the TypeScript AST (`ts-morph` or typescript-eslint rules; C-19b), failure messages prefixed with the `C-n` enforced (C-19c). GitHub Actions `runs-on` pinned to a versioned image, for example `ubuntu-26.04`, never `ubuntu-latest` (C-19e); a floating image can change browser and toolchain installs under an unchanged commit |
| C-20 | tool-checked | `knip` |
| C-21 | tool-checked | gzip baseline recorded in `package.json` `size-limit` |
| C-22 | review-checked | Coverage threshold 90% lines on PURE and STATE directories, enforced by Vitest config |
| C-23 | tool-checked | C-3 rules; `vi.useFakeTimers()` in tests touching time |
| C-24 | review + tool | One-line justification per dependency in `DEPENDENCIES.md`; `size-limit` delta per PR reported against the 5 kB / 20 kB guidance; the C-21 regression check gates |
| C-25 | application check or review | Command in `checks[]` comparing `.architecture-bindings.json` with imports |
| C-26 | tool-checked | License inventory at build |
| C-27 | application check or review | Command in `checks[]` matching lint suppressions to the exceptions document |
| C-28 | review-checked | |
| C-29 | validator + review | Adoption record `profile` |
| C-30 | review-checked | Generated types diffed in CI where a generator exists |
| C-31 | tool-checked | `gitleaks` or `secretlint` in CI; `.env.example` committed |
| C-32–C-35 | tool-checked | Locale-file integrity tests (Vitest): base-key coverage, shape-identical key sets, supported-list versus files, no duplicate values in variants |
| C-36 | validator | `profile.localization.domains` |
| C-37, C-38 | tool-checked | Uniqueness test over base-language display names; symbol tables excluded from translation files |
| C-39 | tool-checked | Dead-key guard test against a committed allowlist |
| C-40 | tool-checked | Build-only prune plugin (for example a Vite plugin) plus a test that pruned resolution equals unpruned |
| C-41 | review + e2e | Playwright check on an RTL locale where a VIEW exists; RTL set in one module |
| C-45–C-48 | tool-checked | Registry schema test; factor-equals-function test; marker predicate test; order-derivation test with exemption list |
| C-49 | review-checked | PR checklist item; sources view renders citations |
| C-42, C-43 | tool-checked | Formatting through `Intl` wrappers in PLATFORM-PURE with injected locale and numeral preference; `no-restricted-globals` on `navigator` in PURE; no numeral data in locale files (test) |

## Synchronous data I/O (C-51)

From release 1.8.3.0 (#188). The reference configuration is `tests/typescript-rules/c51-config.mjs`, tested by the fixture in that directory.

- **Rules.**
  - `@typescript-eslint/no-restricted-imports` with `allowTypeImports: true` bans the default and namespace imports of `node:fs` and `node:child_process`, and their exports whose names end in `Sync`. The list is computed in the ESLint config from the running Node, so it follows the Node version. It also bans `DatabaseSync` and `StatementSync` from `node:sqlite`, which has no asynchronous form. Application code imports named functions, or uses `node:fs/promises`.
  - `no-restricted-globals` and `no-restricted-properties` ban `localStorage` and `sessionStorage`, also on `globalThis`, `window` and `self`. ESLint does not merge rule options across config objects, so an application merges these lists with its C-3 lists.
  - `@typescript-eslint/no-floating-promises`, part of `strict-type-checked`, rejects a promise that is neither awaited nor handled.
  - `linterOptions.reportUnusedDisableDirectives: "error"`, so a disable comment that no longer suppresses anything fails.
  - From 1.8.7.0 (#221):
    - `@typescript-eslint/no-require-imports` rejects `require()`;
    - `no-restricted-syntax` rejects a dynamic `import()` of a literal `node:fs`, `node:child_process` or `node:sqlite`, which returns the whole module as a namespace import does;
    - `no-restricted-syntax` also rejects `.open(...)` with a literal `false` third argument, a synchronous `XMLHttpRequest`.
- **On by default where blocking can harm:**
  - browser code: `single-file`, `hosted-web`, and the web layer of `native-shell`;
  - request handlers: `backend-service`;
  - `os-app` UI code.

  Off by default for `os-tool` and for `tooling` paths, where C-51 is advisory.
- **Overrides.** Three levels:
  1. off for the whole application where its profile is off by default;
  2. per port, with the port's files in the config `ignores`, built from `sync-ports.json` (from 1.9.0.0);
  3. per line, with `eslint-disable-next-line <rule> -- <reason>`.

  Every synchronous data I/O port is listed with its reason in `sync-ports.json`, which the architecture document names. From 1.9.0.0 that file is the single source: the ESLint config reads it and sets `ignores` to the listed `files`, so the config cannot diverge from the list. The fixture in `tests/typescript-rules/` builds its per-port case this way.
- **Default advice.** Await the promise straight away (`await writeFile(...)`). It keeps statement order and the point where an error surfaces, and needs no exception; the cost is that the caller becomes `async`. Starting a promise without awaiting or handling it is not allowed: errors go unhandled, and a later read can overtake the write. Listing a synchronous port is the escape hatch.
- **Not covered by the rules:** a dynamic `import()` with a computed specifier, which is review-checked.

## Pure functions (C-3)

From 1.8.5.0. This maps TypeScript types to the core's [pure function](../coding-core.md#terms) cases for PURE and DATA code. TypeScript does not guarantee immutable values: `readonly` is checked only at compile time, and an alias can still change the value.

- **Not pure by default when taken as input:**
  - class instances, meaning any object with methods, including `Map`, `Set` and `Date`;
  - arrays and object types not marked `readonly`;
  - iterators, generators and streams, including `Iterator`, `Generator`, `AsyncIterable` and `ReadableStream`.
- **Values that need no declaration:**
  - primitives;
  - `readonly T[]`, `ReadonlyArray<T>` and `readonly` tuples;
  - `Readonly<T>` object types;
  - `ReadonlyMap` and `ReadonlySet`.
  - The function must not change any of these, for example by casting away `readonly`.
- **Declaration marker:** a line comment `// pure: <reason>` directly above the function or method declaration, for example `// pure: reads only the readonly fields of Point`. A declaration without a reason is not valid.
- **Memoization:** a memoizing function in PURE or DATA needs a C-27 exception. This covers a cache in a closure or module, or a helper such as lodash `memoize`. Proposed for 1.9.4.0 (#268), the exception also records the measured benefit that C-52 requires, and a cache elsewhere records it in the architecture document.
- **Checks:** `tests/typescript-rules/c3-purity-config.mjs` sets these.
  - `no-param-reassign` with `props: true` flags assigning to a parameter, or to a property or element reachable from it, and `delete` on it.
  - `@typescript-eslint/no-restricted-imports` bans `lodash.memoize`, `memoize-one`, `fast-memoize`, `moize`, `micro-memoize`, `memoizee`, `memoize`, `p-memoize`, `lodash/memoize` and `lodash-es/memoize`, and the `memoize` export of `lodash` and `lodash-es`.
  - From 1.9.0.0, `no-restricted-syntax` on `NewExpression` flags explicit allocation. A kept `new` carries `// eslint-disable-next-line no-restricted-syntax -- pure: <reason>`, which is also the declaration marker for that line.
  - Proposed for 1.9.3.0 (#264, U-1), `no-restricted-syntax` also flags a call of a `.memoize` member (`_.memoize` or the computed `_["memoize"]`, then called), which reaches lodash `memoize` through a default import. A namespace import (`import * as L from "lodash"`) is already flagged by `no-restricted-imports`. A local `memoize` member that is not a memoizer carries `// eslint-disable-next-line no-restricted-syntax -- pure: <reason>`.
  - Review-checked: object and array literals and `map` results (allocation the developer judges), changes through a method call such as `push`, a cache written by hand, taking a class instance or iterator, and transitive calls.

## Compute notes

- `Compute` port default: WebGPU (`navigator.gpu`) with WGSL shaders as data files, WebGL 2 fallback, CPU reference in PURE ([compute components](../components/compute.md)).
- WASM kernels from Rust or C/C++ are reached through the WASM port with typed arrays (profiles §3.8).

## Tooling class

Build and release scripts, code generators and custom checkers (C-19) written in TypeScript or JavaScript take the `tooling` column of the coding core. Their tests take the same class (coding core, language classes).

- Same toolchain as the application: `tsc` strict, the ESLint flat config and Prettier run on tooling paths too. A separate ESLint override for tooling paths relaxes only the rules the `tooling` column marks advisory: role and import rules (C-1 to C-6), granularity (C-11 to C-13), and the C-3 restricted globals. Tooling may read the clock, the file system and the environment.
- Mandatory for tooling: C-14 to C-17 data rules, C-19 and C-20 in CI, C-23 determinism in tests, C-24 to C-26 dependencies, C-27 exceptions, C-30 and C-31 boundaries and secrets.
- Node is the runtime; scripts run as ES modules (`.mjs` or `"type": "module"`).
- Tooling code never ships in the delivered artifact; the C-21 size check and the dead-code check (`knip`) treat tooling entry points as separate roots.

## TypeScript-specific rules

- **TS-1** No `any`; `unknown` at boundaries, narrowed by the boundary validator declared for that boundary (Zod by default, or Ajv standalone or a Drizzle-generated validator as the Schema line above allows).
- **TS-2** No enums; use string-literal unions or `as const` objects.
- **TS-3** No namespaces, no `export default`.
- **TS-4** ESM only; `verbatimModuleSyntax` with explicit `type` imports.
- **TS-5** Single-file targets inline all assets at build; no runtime `import()` of remote modules (profiles §3.1); the [artifact contract](../artifact-contract.md) verifier runs in CI.
- **TS-6** Mandated `single-file` stack (standalone page): Vite with a single-file plugin, html-minifier-terser configured per the artifact contract, Playwright for e2e, GitHub Actions for CI. Deviation requires a documented reason in the adoption record.
- **TS-7** No barrel files: no file consisting only of re-exports and no re-export statement inside a substantive file, except the BL-2 allowances (a single-symbol migration shim with a removal date, a single-symbol shim that selects a runtime dependency's source, and a package's published entry point), each recorded as BL-2 says.
