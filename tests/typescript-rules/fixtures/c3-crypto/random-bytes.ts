import { randomBytes } from "node:crypto";
export const salt = (): Buffer => randomBytes(16);
