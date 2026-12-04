import { sortBy } from "lodash";
// Other lodash exports stay allowed.
export const byName = (rows: readonly { name: string }[]): { name: string }[] => sortBy(rows, "name");
