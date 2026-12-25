import { formatExample } from "#format/format-example.ts";
import type { SensePart } from "#senses/sense-part.types.ts";

export const examples = {
  id: "examples",
  content: ({ examples: list }) => list.map(formatExample).join(""),
} as const satisfies SensePart;
