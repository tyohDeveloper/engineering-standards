import { createHmac } from "node:crypto";
export const tag = (key: Uint8Array, bytes: Uint8Array): string => createHmac("sha256", key).update(bytes).digest("hex");
