import { memoize } from "lodash";
// Memoization is internal state.
export const square = memoize((value: number): number => value * value);
