import type { CardField } from "#note/note-fields.ts";

export interface CardTemplate {
  readonly name: string;
  readonly front: string;
  readonly back: string;
}

export interface NoteType {
  readonly name: string;
  readonly fields: readonly CardField[];
  readonly templates: readonly CardTemplate[];
  readonly css: string;
}
