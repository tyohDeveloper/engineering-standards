// Pure: changes only a value it created itself, before returning it.
export function squares(values: readonly number[]): number[] {
  const result: number[] = [];
  for (const value of values) result.push(value * value);
  return result;
}
