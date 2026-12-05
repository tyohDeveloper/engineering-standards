import _ from "lodash";
// Other lodash members stay allowed.
export const total = (values: readonly number[]): number => _.sum(values);
