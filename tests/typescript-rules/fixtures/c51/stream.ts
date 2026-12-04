import { createReadStream, type ReadStream } from "node:fs";
export function open(path: string): ReadStream { return createReadStream(path); }
