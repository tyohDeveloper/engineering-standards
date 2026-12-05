// The developer keeps the allocation and declares the function pure on that line.
export const index = (names: readonly string[]): Map<string, number> =>
  // eslint-disable-next-line no-restricted-syntax -- pure: returns a fresh Map built only from its inputs
  new Map(names.map((n, i) => [n, i]));
