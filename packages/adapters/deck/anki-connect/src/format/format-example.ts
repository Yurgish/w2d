import type { Sense } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";
import { highlightTarget } from "./highlight-target.ts";

type Example = Sense["examples"][number];

/** Without the translation: the question must not have the answer, not even folded. */
export function formatQuestionExample(example: Example): string {
  return `<div class="example">${highlightTarget(example)}</div>`;
}

/** The translation opens with a tap on the sentence, so the user can first try without it. */
export function formatExample(example: Example): string {
  const translation = escapeHtml(example.translation.trim());
  if (translation === "") {
    return formatQuestionExample(example);
  }
  return (
    `<details class="example"><summary>${highlightTarget(example)}</summary>` +
    `<div class="part-exampleTranslation">${translation}</div></details>`
  );
}
