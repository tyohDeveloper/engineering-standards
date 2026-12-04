const cache = { refreshSync: (): number => 1 };
export function refresh(): number { return cache.refreshSync(); }
