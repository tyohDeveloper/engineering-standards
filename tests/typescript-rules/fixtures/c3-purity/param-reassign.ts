// Reassigns a parameter.
export function clamp(value: number, max: number): number {
  if (value > max) value = max;
  return value;
}
