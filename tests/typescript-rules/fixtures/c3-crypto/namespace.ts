import * as crypto from "node:crypto";
export const digest = (bytes: Uint8Array): string => crypto.createHash("sha256").update(bytes).digest("hex");
