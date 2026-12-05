# SQL Binding Fixture (class `schema`)

Hub-owned fixture for the [SQL binding](../../standards/bindings/sql.md) gate commands ([binding promotion](../../governance/authority-and-release.md#binding-promotion), step 2). It tests the checks, not an application.

- `fixture/`: a clean Drizzle Kit project, with one table definition, its generated migration and a committed `.sqlfluff`. `previous-release.json` names the previous release's last migration and its seed file, `seed/previous-release.sql`; `replay.mjs --previous` builds that snapshot and then applies the rest (C-19, from #264 U-2). `package-lock.json` pins Drizzle Kit, Drizzle ORM and PGlite; `run.py` pins `sqlfluff`.
- `violations/<name>/`: files that overlay the clean project, each planting one violation, with an `expect.json` naming the rule and the check that must fail:
  - `pt2-unmigrated-column`: a column with no migration, caught by generate.
  - `pt2-hand-edited-migration`: a migration edited by hand, which generate cannot see, caught by push after replay.
  - `c25-dialect-subset`: an extension the embedded build lacks, caught by replay.
  - `c19a-lint`: lower-case keywords, caught by lint.
  - `c19-previous-release`: a `NOT NULL` column added with no default. It passes replay on the empty database and is caught by the previous-release replay, because the seeded rows have no value for it. `expect.json` lists `replay` under `passes`, and the runner checks that too.
- `run.py`: installs the pinned packages once with `npm ci`, runs the five checks on the clean project, and then checks each violation.

Run it with `node`, `npm` and `uv` on `PATH`:

```sh
python3 tests/sql-rules/run.py
```

CI runs it in the `sql-rules` job.
