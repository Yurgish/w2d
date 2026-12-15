import type { Analysis } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";
import { unique } from "./unique.ts";

/** Register, domain, literal translation, and what form of the word was entered. */
export function formatNotes({ senses, literalTranslation, inputFormNote }: Analysis): string {
  const lines = [
    ...senses.map(({ register }) => (register === "neutral" ? "" : register)),
    ...senses.map(({ domain }) => domain ?? ""),
    literalTranslation ? `lit. ${literalTranslation}` : "",
    inputFormNote ?? "",
  ];
  return unique(lines).map(escapeHtml).join("<br>");
}
