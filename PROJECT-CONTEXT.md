# Engineering Standards Project Context

## Purpose

Maintain the shared engineering standards hub, review proposed changes, record decisions and releases, and coordinate deliberate adoption across application repositories.

- Project: [Engineering Standards](https://www.perplexity.ai/projects/engineering-standards-88KjnGOsQzyhcD_3obT2VA)
- Repository: [tyohDeveloper/engineering-standards](https://github.com/tyohDeveloper/engineering-standards)
- Owner: David Hoyt / tyohDeveloper.

## Boundaries

GitHub is authoritative for this hub's versioned files and, from release 1.0.0.0 (ADR-0004), for the standards themselves. The `programming` wiki pages are superseded pointers; their last revisions are preserved verbatim under `docs/history/sources/source-snapshots/programming-wiki/`.

Each application retains its own architecture, role/path mapping, deployment target, CI, data requirements, and exception records. Do not infer shared memory or instruction inheritance between Projects.

## Project Files layout

Keep a snapshot of the repository under `engineering-standards/`, preserving relative paths. At the Project root maintain `PROJECT-CONTEXT.md` and `SOURCE-SYNC.json` with source repository URL, exact source commit, copied paths, refresh date, and snapshot status.

Do not copy `.git/`, installed dependencies, caches, downloaded scratch files, or secrets. A successful Project-file submission, not a local file copy alone, establishes persistence.

## Working process

- Review repository status and provenance before relying on a Project snapshot.
- Develop proposals in discussion sessions; record accepted changes and rationale in GitHub.
- Keep architecture reviews separate from implementation and approval to remediate.
- Refresh Project Files at meaningful release/checkpoint boundaries, not silently after every upstream change.
- Skill candidates are the review procedures in `reviews/`; a personal Skill should load the application's adopted standards instead of embedding an unversioned policy copy.

## Open decisions

- Done 2026-10-30: tag `standards-1.0.0.0` on `6adc1ad`; Project Files refreshed; wiki pages replaced with pointers (knowledge commit `cb5c015`); repository made public.
- Version number resolved 2026-10-30: `1.0.0.0`, per the first-component rule for authority changes.
- Done 2026-11-07 to 2026-12-02: releases `1.1.0.0` (durable-datastore classification), `1.1.1.0` (council corrections) and `1.1.2.0` (browser session reclaim at the idle limit), each tagged and listed in `releases/approved.json`.
- Done 2026-12-03: release `1.2.0.0` (language, environment and component scope) approved by the owner and tagged; the pilot was closed early with evidence from the pilot application. Decisions are logged in [language and environment scope](docs/history/requirements/language-and-environment-scope.md).
- Done 2026-12-03: release `1.2.1.0`: clarifications found in the first 1.2.0.0 adoption (C-25 bindings manifest format, AX-7 checker version, AX-8 named pairs).
- Done 2026-12-02: Engineering Standards Project Files snapshot refreshed from `standards-1.0.1.0` to `standards-1.1.2.0` (`88d6ac1`); all 77 files verified against the tag tree; `SOURCE-SYNC.json` records the commit, file list and checks.
- Done 2026-12-03: releases `1.3.0.0` to `1.4.2.0` tagged; both Project Files copies (Engineering Standards and programming) refreshed to `standards-1.4.2.0` (`c528e84`), 160 of 160 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-03: release `1.5.0.0` tagged on `c0d1a0f`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.4.2.0` to `standards-1.5.0.0`, 165 of 165 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-03: release `1.6.0.0` tagged on `d14620b`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.5.0.0` to `standards-1.6.0.0`, 167 of 167 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-03: release `1.7.0.0` tagged on `281e3d4`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.6.0.0` to `standards-1.7.0.0`, 173 of 173 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-03: release `1.8.0.0` tagged on `7df5ed0`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.7.0.0` to `standards-1.8.0.0`, 225 of 225 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-03: release `1.8.1.0` tagged on `988e573`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.8.0.0` to `standards-1.8.1.0`, 234 of 234 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-04: release `1.8.4.0` tagged on `669e1ad`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.8.1.0` to `standards-1.8.4.0` (skipping 1.8.2.0 and 1.8.3.0), 274 of 274 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-04: releases `1.8.5.0` (tagged on `c123776`) and `1.8.6.0` (tagged on `182f9ff`); both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.8.4.0` to `standards-1.8.6.0` (skipping 1.8.5.0), 296 of 296 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-04: release `1.8.7.0` tagged on `30f02ab`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.8.6.0` to `standards-1.8.7.0`, 317 of 317 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-04: release `1.8.8.0` tagged on `12fe9e0`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.8.7.0` to `standards-1.8.8.0`, 318 of 318 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-04: release `1.9.0.0` tagged on `5c86e55`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.8.8.0` to `standards-1.9.0.0`, 329 of 329 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-04: release `1.9.1.0` tagged on `015533d`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.9.0.0` to `standards-1.9.1.0`, 337 of 337 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-04: release `1.9.2.0` tagged on `e607d8d`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.9.1.0` to `standards-1.9.2.0`, 338 of 338 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-05: release `1.9.3.0` tagged on `55a2495`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.9.2.0` to `standards-1.9.3.0`, 349 of 349 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Done 2026-12-05: release `1.9.4.0` tagged on `4551ba0`; both Project Files copies (Engineering Standards and programming) refreshed from `standards-1.9.3.0` to `standards-1.9.4.0`, 350 of 350 files verified against the tag tree; `SOURCE-SYNC.json` in each records the commit, file list and checks.
- Applications adopt in their own repositories after checking local role/path mappings and enforcement; the hub records no adoptions (ADR-0006).
- Open: the atomic-operation scope in the durable-state model's single-writer / multiple-readers class (record operation, transaction, or another defined unit) is not settled (council F-21, #90).
- Decide which procedures to package as personal Skills; none is created by this scaffold.
