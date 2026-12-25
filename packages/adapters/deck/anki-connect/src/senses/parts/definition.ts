import { escapeHtml } from "#format/escape-html.ts";
import type { SensePart } from "#senses/sense-part.types.ts";

export const definition = {
  id: "definition",
  content: ({ definition }) => escapeHtml(definition),
} as const satisfies SensePart;
