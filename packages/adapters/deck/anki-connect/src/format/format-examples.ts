import type { Sense } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";
import { highlightTarget } from "./highlight-target.ts";

const MAX_EXAMPLES = 3;

type Example = Sense["examples"][number];

/** The first example of every sense goes before the second ones, so each meaning is shown. */
export function formatExamples(senses: readonly Sense[]): string {
  const longest = Math.max(0, ...senses.map((sense) => sense.examples.length));
  return Array.from({ length: longest }, (_, index) =>
    senses.flatMap((sense) => sense.examples[index] ?? []),
  )
    .flat()
    .slice(0, MAX_EXAMPLES)
    .map(formatExample)
    .join("");
}

function formatExample(example: Example): string {
  const translation = escapeHtml(example.translation);
  return `<div class="example">${highlightTarget(example)}<div class="example-translation">${translation}</div></div>`;
}
