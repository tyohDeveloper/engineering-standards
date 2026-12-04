import { readFile } from "node:fs/promises";
// Reads a file.
export const load = (path: string): Promise<string> => readFile(path, "utf8");
