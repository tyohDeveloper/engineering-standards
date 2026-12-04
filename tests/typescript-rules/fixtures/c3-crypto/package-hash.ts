import { sha256 } from "@noble/hashes/sha2";
export const digest = (bytes: Uint8Array): Uint8Array => sha256(bytes);
