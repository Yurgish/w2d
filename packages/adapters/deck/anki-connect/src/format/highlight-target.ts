import { splitByTarget } from "@w2d/core";
import type { StoredExample } from "#senses/sense-data.schema.ts";
import { escapeHtml } from "./escape-html.ts";

/** The sentence as HTML, with the learned word in bold. */
export function highlightTarget({ text, targetParts }: StoredExample): string {
  // Without an exact match the example is still useful, only not highlighted.
  const segments = splitByTarget(text, targetParts) ?? [{ text, isTarget: false }];
  return segments
    .map((segment) => {
      const escaped = escapeHtml(segment.text);
      return segment.isTarget ? `<b>${escaped}</b>` : escaped;
    })
    .join("");
}
