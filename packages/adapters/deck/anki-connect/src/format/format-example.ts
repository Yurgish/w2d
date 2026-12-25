import type { Sense } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";
import { highlightTarget } from "./highlight-target.ts";

/** The translation opens with a tap, so the user can first try without it. */
export function formatExample(example: Sense["examples"][number]): string {
  const translation = escapeHtml(example.translation);
  return (
    `<div class="example">${highlightTarget(example)}` +
    `<details class="part-exampleTranslation"><summary>…</summary>${translation}</details></div>`
  );
}
