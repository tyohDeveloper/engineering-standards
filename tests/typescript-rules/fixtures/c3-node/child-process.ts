import { spawn } from "node:child_process";
// Starts a process.
export const run = (command: string) => spawn(command);
