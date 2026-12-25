import type { StoredExample } from "#senses/sense-data.schema.ts";
import { escapeHtml } from "./escape-html.ts";
import { highlightTarget } from "./highlight-target.ts";

/** Without the translation: the question must not have the answer, not even folded. */
export function formatQuestionExample(example: StoredExample): string {
  return `<div class="example">${highlightTarget(example)}</div>`;
}

/** The translation opens with a tap on the sentence, so the user can first try without it. */
export function formatExample(example: StoredExample): string {
  const translation = escapeHtml(example.translation.trim());
  if (translation === "") {
    return formatQuestionExample(example);
  }
  return (
    `<details class="example"><summary>${highlightTarget(example)}</summary>` +
    `<div class="part-exampleTranslation">${translation}</div></details>`
  );
}
