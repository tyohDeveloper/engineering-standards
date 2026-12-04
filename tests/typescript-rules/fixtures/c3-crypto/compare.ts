import { timingSafeEqual } from "node:crypto";
export const same = (left: Uint8Array, right: Uint8Array): boolean => timingSafeEqual(left, right);
