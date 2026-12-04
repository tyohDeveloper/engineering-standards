import { createHash } from "node:crypto";
// A hash with an accumulator: segments are fed in order and the state carries forward.
export function digest(segments: readonly Uint8Array[]): string {
  const state = createHash("sha256");
  for (const segment of segments) state.update(segment);
  return state.digest("hex");
}
