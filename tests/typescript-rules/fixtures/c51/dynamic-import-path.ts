// A dynamic import of a value module performs no data I/O.
export async function joined(root: string, name: string): Promise<string> {
  const path = await import("node:path");
  return path.join(root, name);
}
