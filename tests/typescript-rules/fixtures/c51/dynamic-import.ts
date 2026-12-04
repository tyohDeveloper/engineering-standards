// A dynamic import of node:fs returns the whole module, as a namespace import does.
export async function load(path: string): Promise<string> {
  const fs = await import("node:fs");
  return fs.readFileSync(path, "utf8");
}
