import type { Sense } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";
import { highlightTarget } from "./highlight-target.ts";
import { orderExamples } from "./order-examples.ts";

const MAX_EXAMPLES = 3;

export function formatExamples(senses: readonly Sense[]): string {
  return orderExamples(senses, MAX_EXAMPLES).map(formatExample).join("");
}

function formatExample(example: Sense["examples"][number]): string {
  const translation = escapeHtml(example.translation);
  return `<div class="example">${highlightTarget(example)}<div class="example-translation">${translation}</div></div>`;
}
