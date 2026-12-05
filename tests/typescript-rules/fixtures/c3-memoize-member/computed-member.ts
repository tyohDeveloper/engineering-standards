import _ from "lodash";
// Memoization is internal state, reached through the default import and a computed member.
export const square = _["memoize"]((value: number): number => value * value);
