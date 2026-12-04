import { pbkdf2 } from "node:crypto";
export const derive = (secret: string, salt: Buffer): void => pbkdf2(secret, salt, 1, 32, "sha256", () => undefined);
