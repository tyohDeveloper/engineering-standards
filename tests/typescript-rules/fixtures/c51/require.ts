// A require() call loads a module synchronously, outside the import rules.
const fs = require("node:fs");
export const exists = (path: string): boolean => fs.existsSync(path);
