import { primaryLanguage } from "@w2d/core";
import { renderBlocks } from "#card-blocks/render-blocks.ts";
import type { CardKind } from "#card-kinds/card-kind.types.ts";
import { CARD_KINDS } from "#card-kinds/card-kinds.ts";
import type { CardLayout, CardSides } from "#card-layout/card-layout.types.ts";
import { createCardCss } from "#card-layout/styles/create-card-css.ts";
import { CARD_FIELDS } from "#note/note-fields.ts";
import { buildTemplate } from "./build-template.ts";
import { GAP_TEMPLATE } from "./gap-template.ts";
import type { CardTemplate, NoteType } from "./note-type.types.ts";

const languageNames = new Intl.DisplayNames(["en"], { type: "language" });

/**
 * Each language has its own note type, so its cards can have their own look.
 * `styles` are the user's own: they go last to win over ours.
 */
export function createNoteType(layout: CardLayout, language: string, styles = ""): NoteType {
  return {
    name: `words2deck ${languageNames.of(primaryLanguage(language))}`,
    fields: CARD_FIELDS,
    templates: [...CARD_KINDS.map((card) => createTemplate(card, layout[card.id])), GAP_TEMPLATE],
    css: [createCardCss(layout), styles.trim()].filter(Boolean).join("\n\n"),
  };
}

function createTemplate(card: CardKind, { front, back }: CardSides): CardTemplate {
  return buildTemplate(card, {
    question: renderBlocks(front),
    answer: renderBlocks(back.filter((block) => !front.includes(block))),
  });
}
