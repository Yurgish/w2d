import { type Sense, splitByTarget } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";

const MAX_EXAMPLES = 3;

type Example = Sense["examples"][number];

/**
 * The first example of every sense goes before the second ones, so each meaning
 * is shown if possible. Translations are always stored; the card styles hide them.
 */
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

function formatExample({ text, translation, targetParts }: Example): string {
  // Without an exact match the example is still useful, only not highlighted.
  const segments = splitByTarget(text, targetParts) ?? [{ text, isTarget: false }];
  const html = segments
    .map((segment) => {
      const escaped = escapeHtml(segment.text);
      return segment.isTarget ? `<b>${escaped}</b>` : escaped;
    })
    .join("");
  return `<div class="example">${html}<div class="example-translation">${escapeHtml(translation)}</div></div>`;
}
