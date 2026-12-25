import type { FoundNote } from "@w2d/deck-anki-connect";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

export interface NoteUpdate {
  readonly note: FoundNote;
  readonly word: string;
  /** The new HTML of the fields that are out of date. */
  readonly outdated: Readonly<Record<string, string>>;
  /** `W2dMeta` to write with them. */
  readonly meta: string;
}

export interface MigrationPlan {
  readonly deck: string;
  readonly total: number;
  readonly updates: readonly NoteUpdate[];
  /** Such a note can be in `updates` too, with its other fields. */
  readonly edited: readonly { readonly word: string; readonly fields: readonly string[] }[];
  /** Words of the notes that stay as they are. */
  readonly unreadable: readonly string[];
  readonly newer: readonly string[];
}

/** Where the old notes are. */
export interface MigrationCopies {
  readonly notes: string;
  readonly deck: string;
}

export type MigrationOutcome =
  | { readonly state: "no_notes"; readonly deck: string; readonly noteType: string }
  | { readonly state: "current" }
  | { readonly state: "updated"; readonly count: number; readonly copies: MigrationCopies }
  /** Anki did not answer before anything was changed. */
  | { readonly state: "failed"; readonly diagnosis: Diagnosis }
  | {
      readonly state: "stopped";
      /** The note where it happened. */
      readonly word: string;
      readonly updated: number;
      readonly total: number;
      readonly diagnosis: Diagnosis;
      readonly copies: MigrationCopies;
    };
