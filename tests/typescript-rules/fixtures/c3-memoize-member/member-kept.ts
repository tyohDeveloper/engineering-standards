// A local `memoize` member that is not a memoizer: the developer keeps it and declares the line pure.
const units = { memoize: (name: string): string => name.trim() };
export const unitName = (name: string): string =>
  // eslint-disable-next-line no-restricted-syntax -- pure: units.memoize trims its argument and keeps no state
  units.memoize(name);
