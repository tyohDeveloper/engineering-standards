# TypeScript rule fixture (binding C-3, C-11, C-51)

A check that the ESLint rules named in [TypeScript binding](../../standards/bindings/typescript.md) rows C-3, C-11 and C-51 catch what they claim. From release 1.8.3.0 it runs in CI (the `typescript-rules` job). Its pinned packages are in this directory's `package.json` and `package-lock.json`, not in the hub's.

| Fixture | Current C-3 | Control (before 1.4.2.0) |
|---|---|---|
| `random.js`: `Math.random()` | Flagged by `no-restricted-properties` | Not flagged: `no-restricted-globals` matches identifiers, not members (the defect) |
| `fetch.js`: `fetch(url)` | Flagged | Flagged |
| `global-fetch.js`: `globalThis.fetch`, `window.crypto`, `self.localStorage` | Flagged by `no-restricted-properties` | Not flagged (the defect in #102) |
| `allowed.js`: `Math.floor` | Not flagged | Not flagged |

Run with Node 22 or later:

```sh
cd tests/typescript-rules && npm ci && node run.mjs
```

`ESLINT_PATH` still selects a different ESLint for the C-3 and C-11 cases.

C-11 cases (BL-1 counting):

| Fixture | Current C-11 (`max: 22`, skip blank and comment lines) | Control (before 1.5.0.0, `max: 20`) |
|---|---|---|
| `body-20.js`: 20 body lines plus a blank and a comment line | Not flagged | Flagged: ESLint counts the signature and brace (the defect in #76) |
| `body-21.js`: 21 body lines | Flagged | Flagged |

C-51 cases (#188). The TypeScript sources in `fixtures/c51/` are linted with type information. The rules come from `c51-config.mjs`, the binding's reference configuration.

| Case | Flagged | Not flagged |
|---|---|---|
| `c51-current`: rules on, no overrides | `member.ts`, `named.ts`, `aliased.ts`, `namespace.ts`, `exec.ts`, `sqlite.ts` (restricted imports); `storage.ts`, `settings-port.ts` (`no-restricted-globals`); `window-storage.ts` (`no-restricted-properties`); `floating.ts` (`no-floating-promises`); from 1.8.7.0, each checked for its rule: `require.ts` (`no-require-imports`), `dynamic-import.ts` and `sync-xhr.ts` (`no-restricted-syntax`) | `promises.ts`, `awaited.ts`, `stream.ts`, `typeonly.ts`, `user-sync.ts`, `disabled-line.ts` (a per-line override with its reason); `dynamic-import-path.ts`, `async-xhr.ts`; `computed-import.ts`, a known gap that stays review-checked |
| `c51-port-ignored`: `settings-port.ts` in the config `ignores` (per-port override), built from `fixtures/c51-sync-ports/sync-ports.json` from 1.9.0.0 | As above, except `settings-port.ts` | `settings-port.ts` is not linted |
| `c51-off`: rule off for the whole application | `disabled-line.ts`: its disable comment no longer suppresses anything, so it is reported | Everything else |

C-3 cryptography cases (from 1.8.4.0). The rules come from `c3-crypto-config.mjs` and apply to PURE and DATA paths. Only hashes with an accumulator, and HMAC, are pure (coding core, Terms: I/O).

| Case | Flagged | Not flagged |
|---|---|---|
| `c3-crypto-current` | `random-bytes.ts`, `cipher.ts`, `sign.ts`, `key-generation.ts`, `key-derivation.ts`, `namespace.ts`, `default-import.ts`, `package-cipher.ts` (`@noble/ciphers`), `package-sign.ts` (`tweetnacl`) | `hash.ts` (accumulator hash), `hmac.ts`, `compare.ts` (`timingSafeEqual`), `type-only.ts`, `package-hash.ts` (`@noble/hashes`) |
| `c3-crypto-control-pre-1.8.4.0`: no import rule for `node:crypto` | Nothing | Everything |

C-3 pure-function cases (from 1.8.5.0, #203). The rules come from `c3-purity-config.mjs` and apply to PURE and DATA paths. That file merges the cryptography imports into the same `@typescript-eslint/no-restricted-imports` entry, because ESLint keeps only the last entry for a rule name. Each flagged fixture must be flagged by its named rule only.

| Case | Flagged | Not flagged |
|---|---|---|
| `c3-purity-current` | `param-property.ts`, `param-element.ts`, `param-delete.ts`, `param-reassign.ts` (`no-param-reassign` with `props: true`); `memoize-lodash.ts`, `memoize-path.ts`, `memoize-one.ts`, `crypto-still-flagged.ts` (restricted imports) | `local-mutation.ts`, `readonly-read.ts` (not flagged; from 1.8.8.0 both return a newly allocated value, a sign of impurity that no lint rule checks), `lodash-other.ts`, `declared-pure.ts` (`// pure:` marker); `param-push.ts`, a known gap: changes made through a method call stay review-checked |
| `c3-purity-control-pre-1.8.5.0`: cryptography rule only | `crypto-still-flagged.ts` | Everything else |
| `c3-purity-merged-crypto`: the merged rule on `fixtures/c3-crypto/` | The same nine fixtures as `c3-crypto-current` | The same five |

C-3 environment and Node I/O cases (from 1.8.7.0, #221 G-1). `c3-config.mjs` is the full C-3 reference configuration. It merges the ambient globals (now with `process`), the Node I/O modules, the cryptography imports and the pure-function rules into one entry per rule.

| Case | Flagged | Not flagged |
|---|---|---|
| `c3-node-current` | `env.ts`, `argv.ts` (`no-restricted-globals`); `global-process.ts` (`no-restricted-properties`); `fs-promises.ts`, `os-unprefixed.ts`, `net.ts`, `child-process.ts`, `process-module.ts` (restricted imports) | `type-only.ts`, `path.ts` (`node:path`), `env-parameter.ts` (value passed in) |
| `c3-node-control-pre-1.8.7.0`: the 1.8.6.0 rules | Nothing | Everything |
| `c3-merged-purity`, `c3-merged-crypto`: the merged config on `fixtures/c3-purity/` and `fixtures/c3-crypto/` | The same fixtures as `c3-purity-current` and `c3-crypto-current`, by the same rules | The same |
