import memoizeOne from "memoize-one";
// Memoization is internal state.
export const square = memoizeOne((value: number): number => value * value);
