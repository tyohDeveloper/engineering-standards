import { randomBytes } from "node:crypto";
// The merged import rule keeps the cryptography bans.
export const nonce = (): Buffer => randomBytes(12);
