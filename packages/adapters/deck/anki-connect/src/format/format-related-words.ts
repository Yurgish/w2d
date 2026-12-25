import { escapeHtml } from "./escape-html.ts";
import { uniqueNonEmpty } from "./unique-non-empty.ts";

/** A sign instead of a label like "synonyms" needs no translation. */
export function formatRelatedWords(sign: "≈" | "≠", words: readonly string[]): string {
  const unique = uniqueNonEmpty(words);
  return unique.length === 0 ? "" : `${sign} ${escapeHtml(unique.join(", "))}`;
}
