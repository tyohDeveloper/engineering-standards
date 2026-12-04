import { env } from "node:process";
// Reads the environment through the process module.
export const home = (): string | undefined => env.HOME;
