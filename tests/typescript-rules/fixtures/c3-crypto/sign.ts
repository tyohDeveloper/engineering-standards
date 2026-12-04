import { sign } from "node:crypto";
export const signature = (data: Buffer, key: string): Buffer => sign("sha256", data, key);
