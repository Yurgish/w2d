import { NOTE_FIELDS } from "#note/note-fields.ts";
import { CardOptions } from "./card-options.schema.ts";
import { createVocabTemplates } from "./create-vocab-templates.ts";
import type { NoteType } from "./note-type.types.ts";
import { EXAMPLE_TRANSLATION_CSS, VOCAB_CSS } from "./vocab-css.ts";
import { VOCAB_V1 } from "./vocab-v1.ts";

export function createVocabNoteType(options: CardOptions = {}): NoteType {
  const card = CardOptions.parse(options);
  return {
    name: VOCAB_V1,
    fields: NOTE_FIELDS,
    templates: createVocabTemplates(card),
    css: card.exampleTranslation ? VOCAB_CSS + EXAMPLE_TRANSLATION_CSS : VOCAB_CSS,
  };
}
