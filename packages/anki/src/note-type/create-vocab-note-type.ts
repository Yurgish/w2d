import { NOTE_FIELDS } from "../note/note-fields.ts";
import { CardOptions } from "./card-options.schema.ts";
import { createVocabTemplates } from "./create-vocab-templates.ts";
import type { NoteType } from "./note-type.types.ts";
import { EXAMPLE_TRANSLATION_CSS, VOCAB_CSS } from "./vocab-css.ts";

/** The note type with the cards that show what the user has chosen. */
export function createVocabNoteType(options: CardOptions = {}): NoteType {
  const card = CardOptions.parse(options);
  return {
    name: "words2deck Vocab v1",
    fields: NOTE_FIELDS,
    templates: createVocabTemplates(card),
    css: card.exampleTranslation ? VOCAB_CSS + EXAMPLE_TRANSLATION_CSS : VOCAB_CSS,
  };
}
