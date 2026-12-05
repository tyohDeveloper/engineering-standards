// Not pure from 1.8.8.0: it returns a newly allocated object (a sign of impurity). No lint rule checks allocation.
export function moved(point: Readonly<{ x: number; y: number }>, dx: number): { x: number; y: number } {
  return { ...point, x: point.x + dx };
}
