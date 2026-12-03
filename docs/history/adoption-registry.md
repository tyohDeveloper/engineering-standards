# Adoption Registry (retired)

Non-normative history. The hub kept a registry of application adoption records in `adoption/` until release 1.3.0.0, when [ADR-0006](../adr/0006-standards-do-not-reference-applications.md) retired it: applications refer to the standards, and each application keeps and checks its own `STANDARDS-ADOPTION.json` ([adopting the standards](../../governance/adoption.md)). The records themselves remain in the repository history at [`da4fcff`](https://github.com/tyohDeveloper/engineering-standards/tree/da4fcff/adoption).

The table is the registry as it stood at retirement. It was already stale: OmniUnitConverter-Calculator's own record pinned 1.2.1.0, and multiCalc had no record after its restart.

## Registered applications at retirement

| Application | Policy | Source commit | Adopted | Record |
|---|---|---|---|---|
| [tyohDeveloper/apple-music](https://github.com/tyohDeveloper/apple-music) | 1.0.1.0 (schema 2); app `b272d80` | `bb876dd` | 2026-10-30 | `apple-music.json` |
| [tyohDeveloper/OmniUnitConverter-Calculator](https://github.com/tyohDeveloper/OmniUnitConverter-Calculator) | 1.0.1.0 (schema 2) | `bb876dd` | 2026-10-30 | `omniunitconverter-calculator.json` |
| [tyohDeveloper/Unicode-Explorer](https://github.com/tyohDeveloper/Unicode-Explorer) | 1.0.1.1 (schema 2); app `3c00a6e` | `9f00458` | 2026-10-30 | `unicode-explorer.json` |
| [tyohDeveloper/history-and-prehistory](https://github.com/tyohDeveloper/history-and-prehistory) | 1.0.1.1 (schema 2) | `9f00458` | 2026-10-30 | `history-and-prehistory.json` |
| [tyohDeveloper/Book-Converter](https://github.com/tyohDeveloper/Book-Converter) | 1.0.1.1 (schema 2) | `9f00458` | 2026-10-30 | `book-converter.json` |
| [tyohDeveloper/multiCalc](https://github.com/tyohDeveloper/multiCalc) | 1.0.1.1 (schema 2) | `9f00458` | 2026-10-30 | `multicalc.json` |
| [tyohDeveloper/Css-editor](https://github.com/tyohDeveloper/Css-editor) | 1.0.1.1 (schema 2) | `9f00458` | 2026-10-30 | `css-editor.json` |
| [tyohDeveloper/income-tiles](https://github.com/tyohDeveloper/income-tiles) | 1.0.1.1 (schema 2) | `9f00458` | 2026-10-30 | `income-tiles.json` |
| [tyohDeveloper/Monaco-JSON-Editor](https://github.com/tyohDeveloper/Monaco-JSON-Editor) | 1.0.1.1 (schema 2) | `9f00458` | 2026-10-30 | `monaco-json-editor.json` |

## Recorded out of scope

| Repository | Decision |
|---|---|
| [tyohDeveloper/Examples](https://github.com/tyohDeveloper/Examples) | Non-application scratch repository; v2.2 copy removed (PR #3); archived 2026-10-30 |
| [tyohDeveloper/name](https://github.com/tyohDeveloper/name) | Unfinished 2019 Clojure library skeleton; v2.2 copy removed (PR #2); archived 2026-10-30 |

## Registry changes not assigned to a release

These changelog entries described registry updates and were moved here from the changelog's Unreleased section:

- Examples and name recorded out of scope and archived 2026-10-30.
- apple-music record replaced: 1.0.1.0 schema 2 at application commit b272d80 (PR #2), superseding the 2.2 record of 2026-10-19.
- Unicode-Explorer record updated to application commit 3c00a6e: EXC-0001, EXC-0002, EXC-0003 closed (dead code, license inventory, secret scanning now automated).
- Adoption records at 1.0.1.1 for Unicode-Explorer, history-and-prehistory, Book-Converter, multiCalc, Css-editor, income-tiles and Monaco-JSON-Editor (application PRs merged 2026-10-30). Examples and name recorded out of scope in their own READMEs (non-application repositories; no record).

PR numbers in these entries refer to the application's repository.
