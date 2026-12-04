import type { Stats } from "node:fs";
// A type-only import performs no I/O.
export const isLarge = (stats: Readonly<Stats>): boolean => stats.size > 1_000_000;
