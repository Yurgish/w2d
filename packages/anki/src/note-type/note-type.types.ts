import type { NoteField } from "../note/note-fields.ts";

export interface CardTemplate {
  readonly name: string;
  readonly front: string;
  readonly back: string;
}

export interface NoteType {
  readonly name: string;
  readonly fields: readonly NoteField[];
  readonly templates: readonly CardTemplate[];
  readonly css: string;
}
