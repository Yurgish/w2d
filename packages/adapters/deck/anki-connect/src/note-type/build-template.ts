import type { CardKind } from "#card-kinds/card-kind.types.ts";
import type { CardTemplate } from "./note-type.types.ts";

/** Anki creates no card when its front is empty, so everything there depends on the field. */
export function buildTemplate(
  { id, templateName, enabledBy }: Pick<CardKind, "id" | "templateName" | "enabledBy">,
  { question, answer }: { question: string; answer: string },
): CardTemplate {
  return {
    name: templateName,
    front: enabledBy ? `{{#${enabledBy}}}${question}{{/${enabledBy}}}` : question,
    back: [
      `<div class="answer ${id}">`,
      "{{FrontSide}}",
      '<hr id="answer">',
      answer,
      "</div>",
    ].join("\n"),
  };
}
