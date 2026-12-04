import { writeFile } from "node:fs/promises";
export async function save(path: string, text: string): Promise<void> {
  await writeFile(path, text, "utf8");
}
// eslint-disable-next-line no-restricted-globals -- C-51: one-byte flag read at startup, listed in the architecture document
export const flag = localStorage.getItem("flag");
