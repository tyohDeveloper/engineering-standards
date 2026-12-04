import { writeFile } from "node:fs/promises";
export function save(path: string, text: string): void {
  writeFile(path, text, "utf8");
}
