import { generateKeyPair } from "node:crypto";
export const generate = (): void => generateKeyPair("ed25519", () => undefined);
