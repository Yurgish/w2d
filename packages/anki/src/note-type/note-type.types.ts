import type { NoteField } from "../note/note-fields.ts";

export interface CardTemplate {
  readonly name: string;
  readonly front: string;
  readonly back: string;
}

/** Describes how Anki stores notes and turns them into cards. */
export interface NoteType {
  readonly name: string;
  readonly fields: readonly NoteField[];
  readonly templates: readonly CardTemplate[];
  readonly css: string;
}
