import { formatSenseHead } from "#format/format-sense-head.ts";
import type { SensePart } from "#senses/sense-part.types.ts";

export const translation = {
  id: "translation",
  required: true,
  row: "sense-head",
  // The rest of the row stays: it tells the meanings apart.
  foldedClass: "part-translation",
  content: formatSenseHead,
} as const satisfies SensePart;
