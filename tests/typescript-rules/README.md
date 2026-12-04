# TypeScript rule fixture (binding C-3)

A manual check that the ESLint rules named in [TypeScript binding C-3](../../standards/bindings/typescript.md) catch what they claim. It is not part of CI, because the hub has no npm dependencies.

| Fixture | Current C-3 | Control (before 1.4.2.0) |
|---|---|---|
| `random.js`: `Math.random()` | Flagged by `no-restricted-properties` | Not flagged: `no-restricted-globals` matches identifiers, not members (the defect) |
| `fetch.js`: `fetch(url)` | Flagged | Flagged |
| `global-fetch.js`: `globalThis.fetch`, `window.crypto`, `self.localStorage` | Flagged by `no-restricted-properties` | Not flagged (the defect in #102) |
| `allowed.js`: `Math.floor` | Not flagged | Not flagged |

Run with ESLint 9 and Node 22 or later:

```sh
ESLINT_PATH=/path/to/node_modules/eslint/lib/api.js node tests/typescript-rules/run.mjs
```
