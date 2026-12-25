import { escapeHtml } from "#format/escape-html.ts";
import type { SensePart } from "#senses/sense-part.types.ts";

export const translation = {
  id: "translation",
  required: true,
  content: ({ translations }) => escapeHtml(translations.join(", ")),
} as const satisfies SensePart;
