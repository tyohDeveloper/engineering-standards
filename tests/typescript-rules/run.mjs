// TypeScript binding rule check (C-3, C-3 cryptography, C-3 pure functions, C-3 environment and Node I/O, C-11, C-51). Run after `npm ci` in this directory; ESLINT_PATH overrides the ESLint used for the C-3 and C-11 cases.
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

const tseslint = (await import("typescript-eslint")).default;
const { c51Rules } = await import("./c51-config.mjs");
const c51Fixtures = ["member.ts", "named.ts", "aliased.ts", "namespace.ts", "exec.ts", "sqlite.ts", "storage.ts",
  "window-storage.ts", "floating.ts", "settings-port.ts", "require.ts", "dynamic-import.ts", "sync-xhr.ts"];
// #221 G-2: the rule that must flag each new fixture in c51-current.
const c51Rule = { "require.ts": "@typescript-eslint/no-require-imports", "dynamic-import.ts": "no-restricted-syntax",
  "sync-xhr.ts": "no-restricted-syntax" };
// C-51 cases (L-1 to L-6, #188): TypeScript sources with type information, so no-floating-promises can run.
const { readFileSync } = await import("node:fs");
const syncPorts = JSON.parse(readFileSync(path.join(here, "fixtures/c51-sync-ports/sync-ports.json"), "utf8"));
if (syncPorts.schemaVersion !== 1 || !Array.isArray(syncPorts.ports)
  || !syncPorts.ports.every((p) => p.port && p.reason && Array.isArray(p.files) && p.files.length > 0)) {
  throw new Error("C-51: fixtures/c51-sync-ports/sync-ports.json does not match templates/sync-ports.json");
}
const syncPortFiles = syncPorts.ports.flatMap((p) => p.files);
const c51Cases = {
  // The rule on, no overrides: every synchronous call, storage use and floating promise is flagged.
  "c51-current": { rules: c51Rules, flagged: c51Fixtures },
  // L-4 per-port override: the settings port's file is in the config ignores.
  // From 1.9.0.0 (#239 M-1) the ignores come from sync-ports.json, the one list of synchronous ports.
  "c51-port-ignored": { rules: c51Rules, ignores: syncPortFiles,
    flagged: c51Fixtures.filter((file) => file !== "settings-port.ts") },
  // L-3: the rule off for the whole application (an os-tool or tooling path).
  // Disable comments that no longer suppress anything are errors, so a stale per-line override is caught.
  "c51-off": { rules: {}, flagged: ["disabled-line.ts"] },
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
for (const [name, { rules, flagged, ignores = [] }] of Object.entries(c51Cases)) {
  const eslint = new ESLint({
    cwd: here,
    overrideConfigFile: true,
    overrideConfig: [
      { ignores },
      {
        files: ["fixtures/c51/*.ts"],
        languageOptions: { parser: tseslint.parser, parserOptions: { projectService: true, tsconfigRootDir: here } },
        plugins: { "@typescript-eslint": tseslint.plugin },
        linterOptions: { reportUnusedDisableDirectives: "error" },
        rules,
      },
    ],
  });
  for (const result of await eslint.lintFiles(["fixtures/c51/*.ts"], { warnIgnored: false })) {
    const file = path.basename(result.filePath);
    const isFlagged = result.errorCount > 0;
    if (name === "c51-current" && c51Rule[file]) {
      const ruleIds = [...new Set(result.messages.map((m) => m.ruleId))];
      const ruleOk = ruleIds.length === 1 && ruleIds[0] === c51Rule[file];
      if (!ruleOk) failed += 1;
      console.log(`${ruleOk ? "ok  " : "FAIL"} ${name} ${file}: rule ${ruleIds.join(", ")}`);
    }
    const ok = isFlagged === flagged.includes(file);
    if (!ok) failed += 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${name} ${file}: ${isFlagged ? "flagged" : "not flagged"}`);
  }
}
// C-3 cryptography cases: only hashing (with an accumulator) and HMAC are pure; everything else in
// node:crypto, and the cipher and signing packages, is flagged in PURE and DATA.
const { c3CryptoRules } = await import("./c3-crypto-config.mjs");
const cryptoFlagged = ["random-bytes.ts", "cipher.ts", "sign.ts", "key-generation.ts", "key-derivation.ts",
  "namespace.ts", "default-import.ts", "package-cipher.ts", "package-sign.ts"];
for (const [name, { rules, flagged }] of Object.entries({
  "c3-crypto-current": { rules: c3CryptoRules, flagged: cryptoFlagged },
  // Control: the 1.8.1.0 binding had no import rule for node:crypto, so nothing is flagged.
  "c3-crypto-control-pre-1.8.4.0": { rules: {}, flagged: [] },
})) {
  const eslint = new ESLint({
    cwd: here,
    overrideConfigFile: true,
    overrideConfig: [{
      files: ["fixtures/c3-crypto/*.ts"],
      languageOptions: { parser: tseslint.parser },
      plugins: { "@typescript-eslint": tseslint.plugin },
      rules,
    }],
  });
  for (const result of await eslint.lintFiles(["fixtures/c3-crypto/*.ts"])) {
    const file = path.basename(result.filePath);
    const isFlagged = result.errorCount > 0;
    const ok = isFlagged === flagged.includes(file);
    if (!ok) failed += 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${name} ${file}: ${isFlagged ? "flagged" : "not flagged"}`);
  }
}
// C-3 pure-function cases (1.8.5.0, #203): input changes and memoizing imports are flagged in PURE and DATA.
// Each flagged fixture names the rule that must flag it. param-push.ts is a known gap: it is review-checked.
const { c3PurityRules } = await import("./c3-purity-config.mjs");
const imports = "@typescript-eslint/no-restricted-imports";
const purityFlagged = {
  "param-property.ts": "no-param-reassign", "param-element.ts": "no-param-reassign",
  "param-delete.ts": "no-param-reassign", "param-reassign.ts": "no-param-reassign",
  "memoize-lodash.ts": imports, "memoize-path.ts": imports, "memoize-one.ts": imports,
  "crypto-still-flagged.ts": imports,
};
for (const [name, { rules, flagged }] of Object.entries({
  "c3-purity-current": { rules: c3PurityRules, flagged: purityFlagged },
  // Control: before 1.8.5.0 the C-3 row had no input-change or memoization rule; only cryptography is flagged.
  "c3-purity-control-pre-1.8.5.0": { rules: c3CryptoRules, flagged: { "crypto-still-flagged.ts": imports } },
})) {
  const eslint = new ESLint({
    cwd: here,
    overrideConfigFile: true,
    overrideConfig: [{
      files: ["fixtures/c3-purity/*.ts"],
      languageOptions: { parser: tseslint.parser },
      plugins: { "@typescript-eslint": tseslint.plugin },
      rules,
    }],
  });
  for (const result of await eslint.lintFiles(["fixtures/c3-purity/*.ts"])) {
    const file = path.basename(result.filePath);
    const ruleIds = [...new Set(result.messages.map((m) => m.ruleId))];
    const expected = flagged[file];
    const ok = expected ? ruleIds.length === 1 && ruleIds[0] === expected : ruleIds.length === 0;
    if (!ok) failed += 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${name} ${file}: ${ruleIds.length ? ruleIds.join(", ") : "not flagged"}`);
  }
}
// The merged import rule must still flag every cryptography fixture the C-3 cryptography case flags.
{
  const eslint = new ESLint({
    cwd: here,
    overrideConfigFile: true,
    overrideConfig: [{
      files: ["fixtures/c3-crypto/*.ts"],
      languageOptions: { parser: tseslint.parser },
      plugins: { "@typescript-eslint": tseslint.plugin },
      rules: c3PurityRules,
    }],
  });
  for (const result of await eslint.lintFiles(["fixtures/c3-crypto/*.ts"])) {
    const file = path.basename(result.filePath);
    const ok = (result.errorCount > 0) === cryptoFlagged.includes(file);
    if (!ok) failed += 1;
    console.log(`${ok ? "ok  " : "FAIL"} c3-purity-merged-crypto ${file}: ${result.errorCount ? "flagged" : "not flagged"}`);
  }
}
// C-3 environment and Node I/O cases (1.8.7.0, #221 G-1), with the merged c3-config.mjs. Each flagged fixture
// names its rule. The merged config must also give the same results on the cryptography and pure-function fixtures.
const { c3Rules } = await import("./c3-config.mjs");
const nodeFlagged = {
  "env.ts": "no-restricted-globals", "argv.ts": "no-restricted-globals",
  "global-process.ts": "no-restricted-properties", "fs-promises.ts": imports, "os-unprefixed.ts": imports,
  "net.ts": imports, "child-process.ts": imports, "process-module.ts": imports,
};
const c3Run = async (dir, rules, check, linterOptions = {}) => {
  const eslint = new ESLint({
    cwd: here,
    overrideConfigFile: true,
    overrideConfig: [{
      files: [`fixtures/${dir}/*.ts`],
      languageOptions: { parser: tseslint.parser },
      plugins: { "@typescript-eslint": tseslint.plugin },
      linterOptions,
      rules,
    }],
  });
  for (const result of await eslint.lintFiles([`fixtures/${dir}/*.ts`])) check(path.basename(result.filePath), result);
};
const report = (name, file, ok, detail) => {
  if (!ok) failed += 1;
  console.log(`${ok ? "ok  " : "FAIL"} ${name} ${file}: ${detail}`);
};
const byRule = (name, flagged) => (file, result) => {
  const ruleIds = [...new Set(result.messages.map((m) => m.ruleId))];
  const expected = flagged[file];
  report(name, file, expected ? ruleIds.length === 1 && ruleIds[0] === expected : ruleIds.length === 0,
    ruleIds.length ? ruleIds.join(", ") : "not flagged");
};
await c3Run("c3-node", c3Rules, byRule("c3-node-current", nodeFlagged));
// Control: the 1.8.6.0 rules (cryptography and pure functions) flag none of these.
await c3Run("c3-node", c3PurityRules, byRule("c3-node-control-pre-1.8.7.0", {}));
// #239 M-2 (1.9.0.0): explicit allocation with `new`.
await c3Run("c3-alloc", c3Rules, byRule("c3-alloc-current", {
  "new-map.ts": "no-restricted-syntax", "new-class.ts": "no-restricted-syntax", "new-array.ts": "no-restricted-syntax",
}));
// Control: the 1.8.8.0 rules (cryptography and pure functions) flag none of these.
// The declaration in declared.ts suppresses nothing under these rules, so unused directives are not reported here.
await c3Run("c3-alloc", c3PurityRules, byRule("c3-alloc-control-pre-1.9.0.0", {}), { reportUnusedDisableDirectives: "off" });
// #264 U-1 (1.9.3.0): `memoize` reached as a member of a lodash default import. A namespace import is already
// flagged by no-restricted-imports, because its `importNames` entry covers `import *`.
await c3Run("c3-memoize-member", c3Rules, byRule("c3-memoize-member-current", {
  "default-import.ts": "no-restricted-syntax", "computed-member.ts": "no-restricted-syntax",
}));
// Control: the 1.9.2.0 rules flag none of these. The kept line suppresses nothing under them.
await c3Run("c3-memoize-member", c3PurityRules, byRule("c3-memoize-member-control-pre-1.9.3.0", {}),
  { reportUnusedDisableDirectives: "off" });
await c3Run("c3-purity", c3Rules, byRule("c3-merged-purity", purityFlagged));
await c3Run("c3-crypto", c3Rules, (file, result) =>
  report("c3-merged-crypto", file, (result.errorCount > 0) === cryptoFlagged.includes(file),
    result.errorCount ? "flagged" : "not flagged"));
process.exit(failed ? 1 : 0);
