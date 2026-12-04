import * as fs from "node:fs";
export function read(path: string): string { return fs.readFileSync(path, "utf8"); }
