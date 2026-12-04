import { execSync } from "node:child_process";
export function list(): string { return execSync("ls").toString(); }
