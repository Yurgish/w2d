import { escapeHtml } from "#format/escape-html.ts";
import { uniqueNonEmpty } from "#format/unique-non-empty.ts";
import type { SensePart } from "#senses/sense-part.types.ts";

/** How and where the word is used, e.g. "informal · medicine". */
export const register = {
  id: "register",
  content: ({ register: style, domain }, labels) =>
    escapeHtml(
      uniqueNonEmpty([style === "neutral" ? "" : labels.register[style], domain ?? ""]).join(" · "),
    ),
} as const satisfies SensePart;
