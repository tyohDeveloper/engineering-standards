export const load = (url) => globalThis.fetch(url);
export const key = () => window.crypto.randomUUID();
export const saved = () => self.localStorage.getItem("k");
