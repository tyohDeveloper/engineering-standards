import memoize from "lodash/memoize";
// Memoization is internal state.
export const square = memoize((value: number): number => value * value);
