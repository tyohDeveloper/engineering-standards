import type { KeyObject } from "node:crypto";
export const kind = (key: KeyObject): string => key.type;
