# SQL Binding (Draft Stub)

Status: Draft stub (ADR-0003), declared by `apple-music` and `book-converter` (class `schema`) and awaiting promotion. Not normative. Promoted to normative by an owner-approved release after the first adoption for code ([binding promotion](../../governance/authority-and-release.md#binding-promotion)); until then the class column of the coding core sets the minimum obligations.

Class: `schema`. Applicability follows the `schema` column in [coding-core.md](../coding-core.md).

## Purpose

Shipped data definitions: DDL, migrations, seed data, constraints, and database functions, in the Postgres dialect limited to the subset supported by the embedded WASM build so that hosted and device-durable editions share one schema (profiles §3.2).

## Expected toolchain and mechanisms (proposed)

- Migration tool named by the application (Drizzle Kit is the current default for TypeScript applications); migrations are files committed with the application, numbered and immutable once released.
- `hosted-durable`: up and down blocks per the baseline. `device-durable`: forward-only with backup-before-migrate and restore-on-failure (profiles §2.4); the departure from the baseline is a recorded exception with owner and expiry.
- Each migration runs in one transaction where Postgres allows it; a failure leaves the previous state (C-17).
- CI applies all migrations to an empty database and to a snapshot from the previous release (C-19).
- Constraints that matter (foreign keys, uniqueness, check constraints) live in the schema (profiles §3.8). Scoping to a user, library or session is not a schema obligation (C-10 not applicable). Row-level security policies required by profiles §2.5 for `hosted-durable` are written in this binding as a profile obligation, not a C-10 obligation.
- No domain calculation in database functions (C-5 trigger); functions are limited to integrity and indexing support.
- Schema is the single source for row types; application types are generated from it (C-30). Where an ORM's table definitions author the schema (Drizzle for TypeScript), migrations are generated from them and committed. Applying table definitions directly to a database without committed migrations (for example `drizzle-kit push`) is limited to local development.
- **Drift check.** Two CI steps. First, CI regenerates migrations from the committed table definitions against the committed migrations and fails if any migration file would be added or changed. The test is the files, not the exit status: `drizzle-kit generate` exits 0 when it writes a new migration.
  - Drizzle Kit 0.x: run `drizzle-kit generate` in a clean checkout and pass only if its output contains `No schema changes, nothing to migrate` and `git status --porcelain` on the migrations folder is empty. Both are needed: with Drizzle Kit 0.31.11, an unmigrated column writes a new migration and exits 0, and an ambiguous rename without a terminal aborts with an error, writes nothing and still exits 0.
  - Drizzle Kit 1.x: `drizzle-kit generate --output json` must return `"status": "no_changes"`; any other status (`ok`, `missing_hints`, `error`) fails ([Drizzle Kit SDK](https://github.com/drizzle-team/drizzle-orm/blob/beta/drizzle-kit/SDK.md)).
  - Regeneration compares the table definitions with the migration tool's snapshot, not with the SQL, so it cannot see a hand-edited or trimmed migration, a custom migration, or an edited snapshot. A second step closes that gap: CI replays the committed migrations on an empty scratch database (the C-19 empty-database job) and compares the result with the table definitions. With Drizzle Kit 0.x, run `drizzle-kit push --strict` against the scratch database (PGlite or a throwaway Postgres) and pass only if it reports `No changes detected`. Without `--strict`, `push` applies the differences it finds and exits 0; with `--strict` and no terminal it aborts before applying anything. With Drizzle Kit 1.x, use the equivalent SDK or JSON-output push and require no pending statements. The push target is only the scratch database the job created; the job's configuration names no other database and holds no credentials for one.
  - Both steps compare structure only: tables, columns, types, nullability, defaults, keys and indexes as the table definitions model them. They do not compare the bodies of CHECK constraints, row-level security (RLS) policies, partial or expression index predicates, or views. A change that edits such an expression in migration SQL by hand is labeled for review (a CI label rule on the migrations path, as in MU-18) and reviewed against the table definitions. RLS behaviour is covered by behavioural RLS tests (profiles §3.3), not by the drift check.
  - Database objects the table definitions do not model (functions, triggers, views, sequences and RLS policies created by custom migrations) are listed in the architecture document. Table filters (`tablesFilter`, `schemaFilter`) exclude unmodeled tables and schemas but cannot exclude sequences or policies; the job keeps an explicit exclusion list for those, and the comparison ignores only the statements that list names.
  - The gate script deletes its scratch database and every output file it reads before each run, so a failed step cannot leave earlier output that a later check reads as a pass.
  - Both steps run non-interactively (no terminal) with a timeout, so a rename prompt fails the job instead of hanging it; an unresolved rename is drift, resolved by generating the migration locally and committing it.
  - `drizzle-kit check` is not a drift check: it checks the consistency of the migration history and collisions between migrations generated on parallel branches ([`drizzle-kit check`](https://orm.drizzle.team/docs/drizzle-kit-check)). Running it as a separate CI step is recommended.
- `sqlfluff` or the migration tool's linter; a dialect-subset check against the PGlite support list.
- No credentials in migration files or seed data (C-31).

## Rule matrix

To be completed. Until then, the `schema` class column sets the minimum obligations.
