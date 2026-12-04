// Reference C-51 lint configuration for the TypeScript binding: synchronous data I/O.
// The restricted names come from the running Node, so the list follows the Node version.
import fs from "node:fs";
import childProcess from "node:child_process";

const message = "C-51: use the asynchronous form, or list this port as synchronous in the architecture document";
const syncNames = (module) => Object.keys(module).filter((name) => name.endsWith("Sync"));
const storage = ["localStorage", "sessionStorage"];

// For @typescript-eslint/no-restricted-imports (paths option).
export const c51RestrictedImports = [
  ...["node:fs", "fs"].map((name) => ({ name, importNames: ["default", ...syncNames(fs)], message, allowTypeImports: true })),
  ...["node:child_process", "child_process"].map((name) => ({ name, importNames: ["default", ...syncNames(childProcess)], message, allowTypeImports: true })),
  // node:sqlite has no asynchronous form; a port using it is listed as synchronous.
  { name: "node:sqlite", importNames: ["DatabaseSync", "StatementSync"], message, allowTypeImports: true },
];

// For no-restricted-globals and no-restricted-properties. ESLint does not merge rule options
// across config objects, so an application merges these with its C-3 lists.
export const c51RestrictedGlobals = storage.map((name) => ({ name, message }));
export const c51RestrictedProperties = ["globalThis", "window", "self"]
  .flatMap((object) => storage.map((property) => ({ object, property, message })));

export const c51Rules = {
  "@typescript-eslint/no-restricted-imports": ["error", { paths: c51RestrictedImports }],
  "no-restricted-globals": ["error", ...c51RestrictedGlobals],
  "no-restricted-properties": ["error", ...c51RestrictedProperties],
  // L-5: a promise is awaited, never left floating.
  "@typescript-eslint/no-floating-promises": "error",
};
