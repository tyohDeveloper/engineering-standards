import { hostname } from "os";
// Reads the OS.
export const host = (): string => hostname();
