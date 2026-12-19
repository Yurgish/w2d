import type { Analysis } from "@w2d/core";
import type { NoteField } from "./note-fields.ts";
import type { NoteMedia } from "./pronunciation/note-media.types.ts";

export interface NoteDraft {
  /** The `Word` field as plain text, for messages. */
  readonly word: string;
  /** HTML. An empty string means there is nothing to show. */
  readonly fields: Readonly<Record<NoteField, string>>;
  readonly tags: readonly string[];
  readonly media?: NoteMedia;
}

export interface BuildNoteError {
  readonly code: "analysis_not_ok";
  readonly status: Exclude<Analysis["status"], "ok">;
}
