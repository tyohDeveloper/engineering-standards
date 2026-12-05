// Explicit allocation: a new Map.
export const index = (names: readonly string[]): Map<string, number> => new Map(names.map((n, i) => [n, i]));
