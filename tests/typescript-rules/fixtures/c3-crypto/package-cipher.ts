import { gcm } from "@noble/ciphers/aes";
export const cipher = (key: Uint8Array, nonce: Uint8Array) => gcm(key, nonce);
