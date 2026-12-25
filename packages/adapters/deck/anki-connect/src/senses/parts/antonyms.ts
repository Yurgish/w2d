import { formatRelatedWords } from "#format/format-related-words.ts";
import type { SensePart } from "#senses/sense-part.types.ts";

export const antonyms = {
  id: "antonyms",
  content: ({ antonyms: words }) => formatRelatedWords("≠", words),
} as const satisfies SensePart;
