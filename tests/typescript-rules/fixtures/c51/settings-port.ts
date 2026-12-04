// A synchronous port listed in the architecture document (C-51): small settings, blocking harms nothing.
export function loadSetting(key: string): string | null { return localStorage.getItem(key); }
