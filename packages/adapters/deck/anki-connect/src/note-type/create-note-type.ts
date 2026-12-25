import { primaryLanguage } from "@w2d/core";
import { renderBlocks } from "#card-blocks/render-blocks.ts";
import type { CardLayout, CardSides } from "#card-layout/card-layout.types.ts";
import { createCardCss } from "#card-layout/create-card-css.ts";
import { CARD_FIELDS } from "#note/note-fields.ts";
import type { NoteType } from "./note-type.types.ts";

const languageNames = new Intl.DisplayNames(["en"], { type: "language" });

/** Each language has its own note type, so its cards can have their own look. */
export function createNoteType(layout: CardLayout, language: string): NoteType {
  const { forward, reverse } = layout;
  return {
    name: `words2deck ${languageNames.of(primaryLanguage(language))}`,
    fields: CARD_FIELDS,
    // The names are the same as in the old note type: Anki keeps the history of a card by them.
    templates: [
      {
        name: "Forward",
        front: renderBlocks(forward.front),
        back: answer("forward", forward),
      },
      {
        name: "Reverse",
        // Anki creates no card when its front is empty, so everything depends on AddReverse.
        front: `{{#AddReverse}}${renderBlocks(reverse.front)}{{/AddReverse}}`,
        back: answer("reverse", reverse),
      },
    ],
    css: createCardCss(layout),
  };
}

function answer(card: "forward" | "reverse", { front, back }: CardSides): string {
  const added = back.filter((id) => !front.includes(id));
  return [
    `<div class="answer ${card}">`,
    "{{FrontSide}}",
    '<hr id="answer">',
    renderBlocks(added),
    "</div>",
  ].join("\n");
}
