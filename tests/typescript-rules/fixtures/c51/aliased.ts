import { readFileSync as load } from "node:fs";
export function read(path: string): string { return load(path, "utf8"); }
