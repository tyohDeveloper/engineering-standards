// Reads the environment through globalThis.
export const home = (): string | undefined => globalThis.process.env.HOME;
