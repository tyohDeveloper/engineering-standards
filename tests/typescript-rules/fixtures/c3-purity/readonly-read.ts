// Pure: reads readonly input and returns a new value.
export function moved(point: Readonly<{ x: number; y: number }>, dx: number): { x: number; y: number } {
  return { ...point, x: point.x + dx };
}
