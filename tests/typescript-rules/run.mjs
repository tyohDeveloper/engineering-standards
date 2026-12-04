// TypeScript binding rule check (C-3, C-11). Run with ESLint 9 resolvable from this directory or ESLINT_PATH.
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const eslintPath = process.env.ESLINT_PATH ?? "eslint";
const { ESLint } = await import(eslintPath.startsWith("/") ? pathToFileURL(eslintPath).href : eslintPath);

const globals = ["Date", "fetch", "localStorage", "crypto", "performance"];
const c3 = {
  "no-restricted-globals": ["error", ...globals],
  "no-restricted-properties": ["error", { object: "Math", property: "random" },
    ...["globalThis", "window", "self"].flatMap((object) => globals.map((property) => ({ object, property })))],
};
// Each case: rules, and the fixtures it must flag. Every other fixture must pass.
const cases = {
  // C-3 as written from 1.4.2.0.
  "c3-current": { rules: c3, flagged: ["random.js", "fetch.js", "global-fetch.js"] },
  // Control: C-3 before 1.4.2.0 listed Math.random under no-restricted-globals.
  "c3-control-pre-1.4.2.0": {
    rules: { "no-restricted-globals": ["error", ...globals, "Math.random"] }, flagged: ["fetch.js"],
  },
  // C-11 from 1.5.0.0 (BL-1): 20 body lines, not counting the signature, closing brace, blank lines or comments.
  "c11-current": {
    rules: { "max-lines-per-function": ["error", { max: 22, skipBlankLines: true, skipComments: true }] },
    flagged: ["body-21.js"],
  },
  // Control: C-11 before 1.5.0.0 used max 20, which counts the signature and brace (the F-7 defect).
  "c11-control-pre-1.5.0.0": { rules: { "max-lines-per-function": ["error", 20] }, flagged: ["body-20.js", "body-21.js"] },
};

let failed = 0;
for (const [name, { rules, flagged }] of Object.entries(cases)) {
  const eslint = new ESLint({
    cwd: here,
    overrideConfigFile: true,
    overrideConfig: [{ files: ["**/*.js"], languageOptions: { ecmaVersion: 2022, sourceType: "module" }, rules }],
  });
  for (const result of await eslint.lintFiles(["fixtures/*.js"])) {
    const file = path.basename(result.filePath);
    const isFlagged = result.errorCount > 0;
    const ok = isFlagged === flagged.includes(file);
    if (!ok) failed += 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${name} ${file}: ${isFlagged ? "flagged" : "not flagged"}`);
  }
}
process.exit(failed ? 1 : 0);
