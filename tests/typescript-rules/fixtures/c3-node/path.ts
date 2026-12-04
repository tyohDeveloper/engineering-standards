import { join } from "node:path";
// node:path works on values and performs no I/O.
export const under = (root: string, name: string): string => join(root, name);
