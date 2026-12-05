// Replays the committed migrations on a PGlite database (C-19, C-25 dialect subset).
// A statement PGlite does not support fails the replay.
//   node replay.mjs <db>                         empty database: apply every migration.
//   node replay.mjs <db> --previous <file.json>  previous-release snapshot (#264, U-2): apply the migrations up to
//                                                the file's `lastMigration`, run its `seed` SQL, then apply the rest.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const [database, flag, previousFile] = process.argv.slice(2);
const client = new PGlite(database);
const db = drizzle(client);
const scratch = mkdtempSync(path.join(tmpdir(), "previous-release-"));
try {
  if (flag === "--previous") {
    const previous = JSON.parse(readFileSync(previousFile, "utf8"));
    const journalPath = path.join(scratch, "meta", "_journal.json");
    cpSync("./migrations", scratch, { recursive: true });
    const journal = JSON.parse(readFileSync(journalPath, "utf8"));
    const last = journal.entries.findIndex((entry) => entry.tag === previous.lastMigration);
    if (last < 0) throw new Error(`lastMigration ${previous.lastMigration} is not in the journal`);
    writeFileSync(journalPath, JSON.stringify({ ...journal, entries: journal.entries.slice(0, last + 1) }));
    await migrate(db, { migrationsFolder: scratch });
    await client.exec(readFileSync(previous.seed, "utf8"));
  }
  await migrate(db, { migrationsFolder: "./migrations" });
} finally {
  rmSync(scratch, { recursive: true, force: true });
  await client.close();
}
