import { writeFile } from "node:fs/promises";
export async function save(path: string, text: string): Promise<void> {
  await writeFile(path, text, "utf8");
}
