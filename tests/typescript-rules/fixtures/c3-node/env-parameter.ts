// The environment value is passed in by the entry module (C-3).
export const greeting = (home: string | undefined): string => `home is ${home ?? "unset"}`;
