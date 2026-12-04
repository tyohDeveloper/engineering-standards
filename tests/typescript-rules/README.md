# TypeScript rule fixture (binding C-3, C-11)

A manual check that the ESLint rules named in [TypeScript binding](../../standards/bindings/typescript.md) rows C-3 and C-11 catch what they claim. It is not part of CI, because the hub has no npm dependencies.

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

C-11 cases (BL-1 counting):

| Fixture | Current C-11 (`max: 22`, skip blank and comment lines) | Control (before 1.5.0.0, `max: 20`) |
|---|---|---|
| `body-20.js`: 20 body lines plus a blank and a comment line | Not flagged | Flagged: ESLint counts the signature and brace (the defect in #76) |
| `body-21.js`: 21 body lines | Flagged | Flagged |
