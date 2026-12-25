import { formatRelatedWords } from "#format/format-related-words.ts";
import type { SensePart } from "#senses/sense-part.types.ts";

export const synonyms = {
  id: "synonyms",
  content: ({ synonyms: words }) => formatRelatedWords("≈", words),
} as const satisfies SensePart;
