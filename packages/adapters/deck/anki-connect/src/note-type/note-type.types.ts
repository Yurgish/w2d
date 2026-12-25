import type { CardField } from "#note/note-fields.ts";

export interface CardTemplate {
  readonly name: string;
  readonly front: string;
  readonly back: string;
}

/** What the user sees and can edit in Anki. */
export interface CardLook {
  readonly templates: readonly CardTemplate[];
  readonly css: string;
}

export interface NoteType extends CardLook {
  readonly name: string;
  readonly fields: readonly CardField[];
}
