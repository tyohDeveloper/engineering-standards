import _ from "lodash";
// Memoization is internal state, reached through the default import.
export const square = _.memoize((value: number): number => value * value);
