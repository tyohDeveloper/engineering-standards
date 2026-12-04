// pure: reads only the fields of the Point instance, which have no setters.
export function length(point: { readonly x: number; readonly y: number }): number {
  return Math.hypot(point.x, point.y);
}
