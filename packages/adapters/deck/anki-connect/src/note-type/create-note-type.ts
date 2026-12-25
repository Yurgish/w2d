import { primaryLanguage } from "@w2d/core";
import { renderBlocks } from "#card-blocks/render-blocks.ts";
import type { CardKind } from "#card-kinds/card-kind.types.ts";
import { CARD_KINDS } from "#card-kinds/card-kinds.ts";
import type { CardLayout, CardSides } from "#card-layout/card-layout.types.ts";
import { createCardCss } from "#card-layout/create-card-css.ts";
import { CARD_FIELDS } from "#note/note-fields.ts";
import type { CardTemplate, NoteType } from "./note-type.types.ts";

const languageNames = new Intl.DisplayNames(["en"], { type: "language" });

/** Each language has its own note type, so its cards can have their own look. */
export function createNoteType(layout: CardLayout, language: string): NoteType {
  return {
    name: `words2deck ${languageNames.of(primaryLanguage(language))}`,
    fields: CARD_FIELDS,
    templates: CARD_KINDS.map((card) => createTemplate(card, layout[card.id])),
    css: createCardCss(layout),
  };
}

function createTemplate(
  { id, templateName, enabledBy }: CardKind,
  { front, back }: CardSides,
): CardTemplate {
  const question = renderBlocks(front);
  const added = back.filter((block) => !front.includes(block));
  return {
    name: templateName,
    // Anki creates no card when its front is empty, so everything depends on the field.
    front: enabledBy ? `{{#${enabledBy}}}${question}{{/${enabledBy}}}` : question,
    back: [
      `<div class="answer ${id}">`,
      "{{FrontSide}}",
      '<hr id="answer">',
      renderBlocks(added),
      "</div>",
    ].join("\n"),
  };
}
