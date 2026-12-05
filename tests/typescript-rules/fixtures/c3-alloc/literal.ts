// An object literal allocates too, but it is left to the developer: no lint rule checks it.
export const pair = (a: number, b: number): { a: number; b: number } => ({ a, b });
