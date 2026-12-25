import { escapeHtml } from "#format/escape-html.ts";
import type { SensePart } from "#senses/sense-part.types.ts";

export const definitionNative = {
  id: "definitionNative",
  openedBy: "definition",
  fallback: { part: "definition", className: "no-native" },
  content: ({ definitionL1 }) => escapeHtml(definitionL1 ?? ""),
} as const satisfies SensePart;
