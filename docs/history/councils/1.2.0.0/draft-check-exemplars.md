# Draft 1.2.0.0 checked against OmniUnit and Unicode Explorer

Checked on 2026-12-03 against hub `main` at `7ff4ed1` (draft 1.2.0.0; latest approved release 1.1.2.0). This was a read-only check: no application repository was changed.

| Application | Commit checked | Adopted at |
|---|---|---|
| [OmniUnitConverter-Calculator](https://github.com/tyohDeveloper/OmniUnitConverter-Calculator) | `3e1f59a` | 1.0.1.0 |
| [Unicode-Explorer](https://github.com/tyohDeveloper/Unicode-Explorer) | `57adfc7` | 1.0.1.1 |

## What was run

| Check | OmniUnit | Unicode Explorer |
|---|---|---|
| The application's own `npm run build` (typecheck, lint, dead code, secrets, licenses, unit tests, bundle, verify) | Pass; 2,156 tests | Pass; 95 tests; artifact 3.31 MB (gzip 2.33 MB) |
| Hub validator with the record rewritten as a 1.2.0.0 adoption (scratch hub copy; 1.2.0.0 listed as approved only there) | Pass | Pass, with three `memoryUnsafe` `use: unshipped` entries (`uharfbuzz`, `brotli`, `wawoff2`) |
| axe-core 4 in Chromium against the built single-file artifact; tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` (AX-1, AX-7) | 2 rules violated; 26 passed; contrast incomplete | 3 rules violated; 26 passed; contrast incomplete |

The validator result shows only that the records are well formed under the draft. It does not show application compliance.

## Findings in the applications

Severity is the impact on adopting 1.2.0.0. "Expected" means the release note already predicts the item.

### OmniUnit

| Rule | Finding | Evidence | Severity |
|---|---|---|---|
| AX-2 | 10 buttons without an accessible name (`button-name`, critical) | Select triggers such as `.w-[180px]` and `.w-[75px]` | Fix before adoption |
| AX-1 (WCAG 2.5.8) | 29 targets smaller than 24 px without spacing (`target-size`) | `.text-accent`, `button[data-testid="display-category-mass"]` | Fix or record under C-27 |
| AX-4 | No reduced-motion handling; `framer-motion` is used in 9 files with no `MotionConfig` or `useReducedMotion` | Search of `client/src` | Fix |
| AX-7 | No automated accessibility check in CI. Playwright e2e already runs in CI, so adding `@axe-core/playwright` is small | `.github/workflows/build.yml` | New CI job (expected) |
| AX-6 | An RTL e2e test exists (`tests/e2e/rtl-locale.e2e.ts`) but makes no accessibility assertions | — | Extend the test |
| AX-10 | The README has no accessibility status | — | Add a section (expected) |
| VW-4 | Tokens are mostly CSS custom properties (44 in `index.css`); 30 hex, `rgb()` or `hsl()` literals outside JSON; 5 Tailwind palette classes in views | Search of `client/src` | Move to the token set (expected) |
| PT-1 | No portability section yet; under D3b the core (`lib/calculator`, `lib/units`) is named at adoption | `docs/CODING-STANDARDS.md` | Due at adoption (expected) |
| PT-2 | Zod schemas in `lib/units` (5 object or array schemas in 2 files) become migration items | `validateCategoryJson.ts`, `categoryDefaults.ts` | Migration items (expected) |
| PT-3 | No shared conformance fixtures for the core | `tests/` | Due at adoption or in the pilot (expected) |
| PT-5 | No value-semantics declaration (number representation, rounding, text normalization) | `docs/` | Write a declaration (expected) |
| PT-8 | `Temporal` (via `temporal-polyfill`) is used in 7 core files, so it needs counterparts recorded (for example `java.time`, Rust `jiff`, Python `datetime` with `zoneinfo`) | `lib/calculator/compute*Conversion.ts` | `DEPENDENCIES.md` entry |

### Unicode Explorer

| Rule | Finding | Evidence | Severity |
|---|---|---|---|
| AX-2 | 19 nested interactive controls (`nested-interactive`): checkboxes inside `role="button"` category headers | `.cat-header[role="button"] > .cat-check` | Fix before adoption |
| AX-2 | `#block-list` has children other than `li` (`list`) | `#block-list` | Fix |
| AX-1 (WCAG 2.5.8) | 11 targets smaller than 24 px (`target-size`) | `.cat-check`, `#blk-0000` | Fix or record under C-27 |
| AX-4 | No `prefers-reduced-motion` or `forced-colors` handling | `src/`, `index.html` | Check whether any motion exists; add a high-contrast check |
| AX-7, AX-10 | No accessibility check in CI and no README status; e2e already runs in CI | `.github/workflows/build.yml` | As OmniUnit (expected) |
| VW-4 | 22 hex color literals in `src/style.css` | Search | Move to the token set (expected) |
| AX-5, GR-5 | The canvas in `glyphProbe.ts` is offscreen and only measures glyphs, so no text alternative is owed and it is not a compute component (CK-1) | `src/fonts/glyphProbe.ts` | None |
| MU-1b | Python tooling uses C or C++ packages: `uharfbuzz` 0.56.3, `brotli` 1.2.0, and `fontTools` 4.66.1 (whose wheels may include compiled modules). TypeScript tooling uses `wawoff2` (WebAssembly-compiled C++). All are unshipped: list them as `use: unshipped` entries with MU-15 pins and MU-16 monitoring | `tools/fonts/requirements.txt`, `tools/fonts/toWoff2.ts` | Inventory entries (expected under D6a) |
| PT-1, PT-2 | No portability section; data schemas without a JSON Schema source become migration items | — | Declare scope, possibly none (expected) |

## Findings about the draft standard

These are small and can be fixed in the hub.

1. **The AX-7 baseline is undefined.** "New violations block merge" assumes a baseline of existing violations, but no rule says where it is kept or how it expires. Both applications start with violations (OmniUnit 39 nodes, Unicode Explorer 31). Suggested sentence: existing violations at adoption are listed in a committed baseline file referenced from the exceptions document, each with an owner and expiry (C-27); the CI check fails on any violation not in the baseline.
2. **The VW-4 token format is ambiguous.** OmniUnit keeps its tokens as CSS custom properties. The rule says tokens are "DATA" with a schema test but does not say whether a CSS custom-property file qualifies, or whether a JSON token source must generate it. Two implementers could decide differently (criterion R-C).
3. **The `unicode-explorer` release-note row is too generic.** It says "as `history-and-prehistory`" ("`memoryUnsafe` entries … if any"). Unicode Explorer is the example D6a was written for, and it has four such dependencies, including a TypeScript-tooling one (`wawoff2`) that the Python binding text does not mention. The row should name them.
4. **WCAG 2.5.8 target size dominates the burden.** It is the most frequent violation in both applications. It is a real AA criterion in WCAG 2.2, so AX-1 is right, but the release note's adoption effects do not mention it.
5. **Not checked:** colour contrast (axe marked it incomplete on both artifacts; it needs manual or rendered review); keyboard operation (AX-3); 200% zoom; screen-reader passes (AX-8). No application code or CI was changed.

## Suggested next steps

1. Apply hub fixes 1–4 (four short edits).
2. If OmniUnit enters the pilot, its pilot change adds the axe e2e check with a baseline, the portability section and declarations, PT-3 fixtures for the core, and the reduced-motion handling.
3. Unicode Explorer is not a pilot application. Its findings carry to its 1.2.0.0 adoption.
