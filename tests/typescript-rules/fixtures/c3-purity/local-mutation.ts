// Not pure from 1.8.8.0: it returns a newly allocated array (a sign of impurity). No lint rule checks allocation.
export function squares(values: readonly number[]): number[] {
  const result: number[] = [];
  for (const value of values) result.push(value * value);
  return result;
}
