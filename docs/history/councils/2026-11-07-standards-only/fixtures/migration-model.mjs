// Standalone model of profiles.md §2.4: "Migrations ship with the application and run at launch. They are
// forward-only. The data directory is backed up before migration; failure restores the backup and reports."
// Store = sql+json+blob: the DB migration may be transactional, but blob/JSON rewrites in the container are not.
import fs from "node:fs"; import path from "node:path";
const root = path.resolve("mig"); const data = path.join(root, "data"); const bak = path.join(root, "backup");
class Kill extends Error {}                       // process death: no catch/finally handler in the app runs
function seed() { fs.rmSync(root, { recursive: true, force: true }); fs.mkdirSync(data, { recursive: true });
  fs.writeFileSync(path.join(data, "schema"), "1");
  for (let i = 0; i < 4; i++) fs.writeFileSync(path.join(data, `blob${i}`), `v1-user-data-${i}`); }
function migrate(killAt) {                        // v1 -> v2 rewrites each blob, then bumps schema
  for (let i = 0; i < 4; i++) { if (killAt === `blob${i}`) throw new Kill();
    fs.writeFileSync(path.join(data, `blob${i}`), "v2:" + fs.readFileSync(path.join(data, `blob${i}`), "utf8")); }
  fs.writeFileSync(path.join(data, "schema"), "2"); }
function launch({ killAt, failAt, variant }) {
  if (fs.readFileSync(path.join(data, "schema"), "utf8") === "2") return "already migrated";
  if (variant === "guarded" && fs.existsSync(path.join(root, "MIGRATING"))) {   // detect interrupted run
    fs.rmSync(data, { recursive: true }); fs.cpSync(bak, data, { recursive: true }); }
  else { fs.rmSync(bak, { recursive: true, force: true }); fs.cpSync(data, bak, { recursive: true }); } // "backed up before migration"
  if (variant === "guarded") fs.writeFileSync(path.join(root, "MIGRATING"), "");
  try { if (failAt) throw new Error("migration error"); migrate(killAt); }
  catch (e) { if (e instanceof Kill) throw e;          // killed: restore never runs
    fs.rmSync(data, { recursive: true }); fs.cpSync(bak, data, { recursive: true }); return "failed->restored"; }
  if (variant === "guarded") fs.rmSync(path.join(root, "MIGRATING")); return "migrated"; }
const state = () => fs.readdirSync(data).sort().map((f) => fs.readFileSync(path.join(data, f), "utf8")).join(" ");
for (const variant of ["literal", "guarded"]) {
  seed(); console.log(`\n[${variant}] control, ordinary failure: ${launch({ failAt: true, variant })} -> ${state()}`);
  seed(); try { launch({ killAt: "blob2", variant }); } catch {}         // power loss mid-migration
  console.log(`[${variant}] after kill at blob2:            ${state()}`);
  const r = launch({ variant });                                         // next launch: recipe runs again
  console.log(`[${variant}] relaunch: ${r} -> ${state()}`);
}
