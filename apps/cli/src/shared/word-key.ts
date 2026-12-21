import type { LookupInput } from "@w2d/core";

/** The same for the same word with the same sentence. */
export function wordKey({ text, context }: LookupInput): string {
  return JSON.stringify([text, context]);
}
