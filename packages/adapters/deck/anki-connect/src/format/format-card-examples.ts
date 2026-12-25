import type { StoredSense } from "#senses/sense-data.schema.ts";
import { formatQuestionExample } from "./format-example.ts";
import { orderExamples } from "./order-examples.ts";

const MAX_EXAMPLES = 3;

/** The question shows one example of every meaning, so none of them is a surprise. */
export function formatCardExamples(senses: readonly StoredSense[]): string {
  const asked = senses.filter(({ examples }) => examples.length > 0).length;
  return orderExamples(senses, Math.max(MAX_EXAMPLES, asked))
    .map((example, index) => {
      const html = formatQuestionExample(example);
      return index < asked ? `<div class="question-example">${html}</div>` : html;
    })
    .join("");
}
