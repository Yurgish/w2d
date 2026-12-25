import type { Analysis, Profile } from "@w2d/core";
import type { LabelChoice } from "#labels/label-choice.schema.ts";
import type { CardField, NoteField } from "./note-fields.ts";
import type { NoteOptions } from "./note-options.schema.ts";
import type { NoteMedia } from "./pronunciation/note-media.types.ts";

/** `vocab-v1` is only for notes that already are in Anki: replacing one keeps its note type. */
export type NoteFormat = "vocab-v1" | "by-language";

export interface NoteSettings {
  readonly profile: Profile;
  readonly note?: NoteOptions;
  readonly labels?: LabelChoice;
}

export interface NoteDraft {
  /** The `Word` field as plain text, for messages. */
  readonly word: string;
  /** HTML. An empty string means there is nothing to show; a new field is only in its format. */
  readonly fields: Readonly<Record<NoteField, string> & Partial<Record<CardField, string>>>;
  readonly tags: readonly string[];
  readonly media?: NoteMedia;
}

export interface BuildNoteError {
  readonly code: "analysis_not_ok";
  readonly status: Exclude<Analysis["status"], "ok">;
}
