// Replays the committed migrations on an empty PGlite database (C-19, C-25 dialect subset).
// A statement PGlite does not support fails the replay.
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const client = new PGlite(process.argv[2]);
try {
  await migrate(drizzle(client), { migrationsFolder: "./migrations" });
} finally {
  await client.close();
}
