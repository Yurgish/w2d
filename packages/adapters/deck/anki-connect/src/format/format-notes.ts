import type { Analysis } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";
import { uniqueNonEmpty } from "./unique-non-empty.ts";

export function formatNotes({ senses, literalTranslation, inputFormNote }: Analysis): string {
  const lines = [
    ...senses.map(({ register }) => (register === "neutral" ? "" : register)),
    ...senses.map(({ domain }) => domain ?? ""),
    literalTranslation ? `lit. ${literalTranslation}` : "",
    inputFormNote ?? "",
  ];
  return uniqueNonEmpty(lines).map(escapeHtml).join("<br>");
}
