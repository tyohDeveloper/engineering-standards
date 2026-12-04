// Alters its input: writes a property of the argument.
export function rename(point: { name: string }, name: string): { name: string } {
  point.name = name;
  return point;
}
