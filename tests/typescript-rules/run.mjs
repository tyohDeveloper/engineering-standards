// TypeScript binding C-3 rule check. Run with ESLint 9 resolvable from this directory or ESLINT_PATH.
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const eslintPath = process.env.ESLINT_PATH ?? "eslint";
const { ESLint } = await import(eslintPath.startsWith("/") ? pathToFileURL(eslintPath).href : eslintPath);

const globals = ["Date", "fetch", "localStorage", "crypto", "performance"];
const configs = {
  // C-3 as written from 1.4.2.0.
  current: {
    "no-restricted-globals": ["error", ...globals],
    "no-restricted-properties": ["error", { object: "Math", property: "random" },
      ...["globalThis", "window", "self"].flatMap((object) => globals.map((property) => ({ object, property })))],
  },
  // Control: C-3 before 1.4.2.0 listed Math.random under no-restricted-globals.
  "control-pre-1.4.2.0": { "no-restricted-globals": ["error", ...globals, "Math.random"] },
};
const expected = {
  current: { "random.js": true, "fetch.js": true, "global-fetch.js": true, "allowed.js": false },
  "control-pre-1.4.2.0": { "random.js": false, "fetch.js": true, "global-fetch.js": false, "allowed.js": false },
};

let failed = 0;
for (const [name, rules] of Object.entries(configs)) {
  const eslint = new ESLint({
    cwd: here,
    overrideConfigFile: true,
    overrideConfig: [{ files: ["**/*.js"], languageOptions: { ecmaVersion: 2022, sourceType: "module" }, rules }],
  });
  for (const result of await eslint.lintFiles(["fixtures/*.js"])) {
    const file = path.basename(result.filePath);
    const flagged = result.errorCount > 0;
    const ok = flagged === expected[name][file];
    if (!ok) failed += 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${name} ${file}: ${flagged ? "flagged" : "not flagged"}`);
  }
}
process.exit(failed ? 1 : 0);
