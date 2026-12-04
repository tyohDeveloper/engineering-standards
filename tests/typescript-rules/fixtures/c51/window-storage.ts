export function load(key: string): string | null { return window.sessionStorage.getItem(key); }
