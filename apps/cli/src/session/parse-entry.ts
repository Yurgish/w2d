import type { LookupInput } from "@w2d/core";

const SEPARATOR = "|";

/** Reads `word` or `word | sentence it was taken from`. */
export function parseEntry(line: string): LookupInput {
  const at = line.indexOf(SEPARATOR);
  if (at === -1) {
    return { text: line.trim() };
  }

  const text = line.slice(0, at).trim();
  const context = line.slice(at + SEPARATOR.length).trim();
  return context === "" ? { text } : { text, context };
}
