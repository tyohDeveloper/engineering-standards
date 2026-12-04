import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./schema/tables.ts",
  out: "./migrations",
  driver: "pglite",
  dbCredentials: { url: process.env.SCRATCH_DB ?? "./scratch-db" },
});
