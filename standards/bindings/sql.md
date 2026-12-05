# SQL Binding

Status: Normative from release 1.8.0.0 for class `schema` (ADR-0003, #63); its gate commands are tested by the hub fixture `tests/sql-rules/`. The drift-check outcome was normative before promotion through portability §1 (PT-2: CI fails on any new or changed migration, and on a replayed schema that differs from the table definitions); the procedure here is the reference way to meet it.

Class: `schema`. Applicability follows the `schema` column in [coding-core.md](../coding-core.md).

## Purpose

Shipped data definitions: DDL, migrations, seed data, constraints, and database functions, in the Postgres dialect limited to the subset supported by the embedded WASM build so that hosted and device-durable editions share one schema (profiles §3.2).

## Toolchain and mechanisms

- Migration tool named by the application (Drizzle Kit is the current default for TypeScript applications); migrations are files committed with the application, numbered and immutable once released.
- `hosted-durable`: up and down blocks per the baseline. `device-durable`: forward-only with backup-before-migrate and restore-on-failure (profiles §2.4); this is standing variant SV-1 (C-50), declared with a yearly review, not an exception.
- Each migration runs in one transaction where Postgres allows it; a failure leaves the previous state (C-17).
- CI applies all migrations to an empty database and to a snapshot from the previous release (C-19). Proposed for 1.9.3.0 (#264, U-2), the hub fixture shows the snapshot job. It applies the migrations up to the previous release's last one, loads seed rows, then applies the rest, so a migration that only works on an empty table fails. An application uses its real previous-release snapshot, or the same build-and-seed steps.
- Constraints that matter (foreign keys, uniqueness, check constraints) live in the schema (profiles §3.8). Scoping to a user, library or session is not a schema obligation (C-10 not applicable). Row-level security policies required by profiles §2.5 for `hosted-durable` are written in this binding as a profile obligation, not a C-10 obligation.
- No domain calculation in database functions (C-5 trigger); functions are limited to integrity and indexing support. Query text issued by MODEL code is `application` class and follows compute TP-3 (D-7).
- Schema is the single source for row types; application types are generated from it (C-30). Where an ORM's table definitions author the schema (Drizzle for TypeScript), migrations are generated from them and committed. Applying table definitions directly to a database without committed migrations (for example `drizzle-kit push`) is limited to local development.
- **Drift check.** Two CI steps. First, CI regenerates migrations from the committed table definitions against the committed migrations and fails if any migration file would be added or changed. The test is the files, not the exit status: `drizzle-kit generate` exits 0 when it writes a new migration.
  - Drizzle Kit 0.x: run `drizzle-kit generate` in a clean checkout and pass only if its output contains `No schema changes, nothing to migrate` and `git status --porcelain` on the migrations folder is empty. Both are needed: with Drizzle Kit 0.31.11, an unmigrated column writes a new migration and exits 0, and an ambiguous rename without a terminal aborts with an error, writes nothing and still exits 0.
  - Drizzle Kit 1.x: `drizzle-kit generate --output json` must return `"status": "no_changes"`; any other status (`ok`, `missing_hints`, `error`) fails ([Drizzle Kit SDK](https://github.com/drizzle-team/drizzle-orm/blob/beta/drizzle-kit/SDK.md)).
  - Regeneration compares the table definitions with the migration tool's snapshot, not with the SQL, so it cannot see a hand-edited or trimmed migration, a custom migration, or an edited snapshot. A second step closes that gap: CI replays the committed migrations on an empty scratch database (the C-19 empty-database job) and compares the result with the table definitions. With Drizzle Kit 0.x, run `drizzle-kit push --strict --verbose` against the scratch database (PGlite or a throwaway Postgres). It passes if it reports `No changes detected`, or if every statement it prints is on the exclusion list below. Without `--strict`, `push` applies the differences it finds and exits 0; with `--strict` and no terminal it prints the planned statements (with `--verbose`) and aborts before applying anything. With Drizzle Kit 1.x, use the equivalent SDK or JSON-output push and require no pending statements. The push target is only the scratch database the job created; the job's configuration names no other database and holds no credentials for one.
  - Both steps compare structure only: tables, columns, types, nullability, defaults, keys and indexes as the table definitions model them. They do not compare the bodies of CHECK constraints, row-level security (RLS) policies, partial or expression index predicates, or views. A change that edits such an expression in migration SQL by hand is labeled for review (a CI label rule on the migrations path, as in MU-18) and reviewed against the table definitions. RLS behaviour is covered by the behavioural RLS tests of profiles §2.5, not by the drift check. Tables that use RLS declare it in their table definitions (`.enableRLS()`, or `pgPolicy` entries), so both steps see whether RLS is enabled; modeled tables are never excluded.
  - Some key and column options do not round-trip through Drizzle Kit 0.31.x: `NULLS NOT DISTINCT` on unique constraints, expression defaults, and generated columns. A hand edit of such an option passes both steps, and an in-sync definition can make `push` plan a spurious drop and re-add. Each such option the application uses is listed in the architecture document, its spurious statements go on the exclusion list, and a CI test asserts the option in the replayed catalog (for example `pg_index.indnullsnotdistinct`, `pg_attrdef`, `pg_attribute.attgenerated`).
  - Database objects the table definitions do not model (functions, triggers, views, sequences and RLS policies created by custom migrations) are listed in the architecture document. Table filters (`tablesFilter`, `schemaFilter`) exclude unmodeled tables and schemas but cannot exclude sequences or policies; the job keeps an explicit exclusion list for those, and the comparison ignores only the exact statements that list names. The list holds two kinds of entry and nothing else: statements on unmodeled objects named in the architecture document, and the spurious statements of the round-trip options above. Each entry names one object and the exact statement, never a pattern that could match a modeled table. The Drizzle Kit version is pinned exactly in the lockfile and recorded beside the list, because the statements `push` prints change between versions; an upgrade re-derives the list in the same change.
  - The gate script deletes its scratch database and every output file it reads before each run, so a failed step cannot leave earlier output that a later check reads as a pass.
  - Both steps run non-interactively (no terminal) with a timeout, so a rename prompt fails the job instead of hanging it; an unresolved rename is drift, resolved by generating the migration locally and committing it.
  - `drizzle-kit check` is not a drift check: it checks the consistency of the migration history and collisions between migrations generated on parallel branches ([`drizzle-kit check`](https://orm.drizzle.team/docs/drizzle-kit-check)). Running it as a separate CI step is recommended.
- **Lint.** `sqlfluff lint migrations` with `sqlfluff` pinned exactly and a committed `.sqlfluff`: `dialect = postgres`, `rules = core`, keywords upper case (`capitalisation.keywords` policy `upper`), tab indentation, and `RF06` and `LT01` excluded because they conflict with the quoting and spacing Drizzle Kit generates.
- **Dialect subset (C-25).** CI replays every committed migration on an empty PGlite database (the C-19 empty-database job). A statement the embedded build does not support fails the replay, so the replay is the subset check; no support list is kept by hand. PGlite and the migrator (`drizzle-orm/pglite/migrator` for Drizzle) are pinned exactly.
- **Other migration tools.** The drift procedure above is the reference for Drizzle Kit. With another migration tool, the outcomes bind: CI fails on a migration the table definitions would add or change, on a replayed schema that differs from them, and on a statement the embedded build rejects.
- No credentials in migration files or seed data (C-31).

## Gate commands

| Check | Command (Drizzle Kit 0.x) | Passes when | Rules |
|---|---|---|---|
| lint | `sqlfluff lint migrations` | exit 0 | C-19a, C-19b |
| generate | `drizzle-kit generate` | output has `No schema changes, nothing to migrate` and the migrations folder is unchanged | C-30, PT-2 |
| replay | apply all migrations to an empty PGlite database | exit 0 | C-17, C-19, C-25 |
| push | after replay, `drizzle-kit push --strict --verbose` on the scratch database, no terminal | output has `No changes detected`, or only exclusion-list statements | C-30, PT-2 |

The hub fixture `tests/sql-rules/` runs these checks on a clean project and on one planted violation per check.

## Rule matrix (class `schema`)

Modes follow the `schema` column of the [coding core](../coding-core.md#language-classes).

| Core | Mode | Mechanism |
|---|---|---|
| C-1–C-4, C-6, C-51 | not-applicable | Roles and ports are application-layer concepts; the migration tool applies migrations. The C-3 [pure function](../coding-core.md#terms) mapping does not apply: `schema` has no PURE or DATA role |
| C-5 | review-checked | No domain calculation in database functions; functions limited to integrity and indexing support |
| C-7–C-10 | not-applicable | State and scoping belong to the application layer; hosted RLS is a profile rule (profiles §2.5) |
| C-11 | advisory | Database functions kept short |
| C-12 | advisory | One migration per change |
| C-13 | advisory | Database functions avoid deep nesting |
| C-14 | review-checked | Seed data in data files with a declared schema, not literals spread through migrations |
| C-15 | review-checked | Constraints (foreign keys, uniqueness, `CHECK`, `NOT NULL`) in the schema and modeled in the table definitions, so the drift check sees them |
| C-16 | review-checked | `uuid` keys; `timestamptz` for timestamps |
| C-16a | review-checked | Zero-based ordinal columns |
| C-17 | tool-checked | Replay fails on the first failing statement; each migration runs in one transaction where Postgres allows it (review) |
| C-45–C-48 | review-checked | Where seed data applies; the application's tests prove C-46 and C-48 |
| C-49 | review-checked | Source citations on non-obvious seed values |
| C-18 | not-applicable | No VIEW |
| C-19a | tool-checked | lint, generate, replay and push run in CI and block merge |
| C-19b | tool-checked | `sqlfluff` parses SQL; Drizzle Kit compares structured snapshots |
| C-19c | review-checked | A custom check names the rule it enforces |
| C-19d | review-checked | Every migrations folder is covered |
| C-19e | review-checked | CI runner image pinned to a named version |
| C-19f | review-checked | Unchecked expressions (`CHECK` bodies, RLS policies, predicates, views) carry the review label |
| C-20–C-21 | not-applicable | No code is bundled; unused tables are a review item |
| C-22 | review-checked | Behavioural tests of constraints and database functions, in the application's tests |
| C-23 | not-applicable | No tests in this class |
| C-24 | not-applicable | The migration tool is chosen by the application's binding |
| C-25 | tool-checked | PGlite replay (dialect subset) |
| C-26 | not-applicable | Schema files carry no dependencies |
| C-27 | review-checked | Departures recorded in the exceptions document |
| C-50 | review-checked | SV-1 for `device-durable` forward-only migrations, declared with its yearly review |
| C-28 | not-applicable | Documentation style is the application's |
| C-29 | review-checked | Profile migration rules: up and down for `hosted-durable`; forward-only with backup and restore for `device-durable` (profiles §2.4) |
| C-30 | tool-checked | generate and push: the table definitions are the one source, and migrations and row types follow them |
| C-31 | review-checked | No credentials in migrations or seed data; the repository's secret scanner runs |
| C-32–C-44 | not-applicable | Locale data is DATA, not schema |

Rule sets: TP-4 for views and other queries defined in the schema; PT-2 row rules, PT-3 query contracts and PT-6; MU not applicable.
