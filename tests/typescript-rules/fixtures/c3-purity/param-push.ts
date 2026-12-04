// Alters its input through a method call. no-param-reassign does not see this; it stays review-checked.
export function appendZero(values: number[]): number[] {
  values.push(0);
  return values;
}
