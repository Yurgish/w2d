import type { Area } from "./text-line.types.ts";

/** Negative if one is to the left of the other. */
export function overlapX(a: Area, b: Area): number {
  return Math.min(a.right, b.right) - Math.max(a.left, b.left);
}
