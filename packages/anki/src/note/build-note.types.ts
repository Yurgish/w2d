import type { Analysis } from "@w2d/core";
import type { NoteField } from "./note-fields.ts";

/** A note ready to be written to Anki. */
export interface NoteDraft {
  /** HTML. An empty string means there is nothing to show. */
  readonly fields: Readonly<Record<NoteField, string>>;
  readonly tags: readonly string[];
}

/** The word was not found, or the user has to clarify it first. */
export interface BuildNoteError {
  readonly code: "analysis_not_ok";
  readonly status: Exclude<Analysis["status"], "ok">;
}
