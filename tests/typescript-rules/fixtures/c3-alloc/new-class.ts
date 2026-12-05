class Point { constructor(readonly x: number, readonly y: number) {} }
// Explicit allocation: a new class instance.
export const origin = (): Point => new Point(0, 0);
