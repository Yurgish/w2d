import type { Result } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import type { NoteBackup } from "./note-backup.schema.ts";

type Fields = Readonly<Record<string, string>>;

export interface NoteChange {
  readonly id: number;
  readonly word: string;
  /** Only the fields that change. */
  readonly old: Fields;
  /** What will be in the same fields instead. */
  readonly next: Fields;
}

export interface NoteChanges {
  readonly at: Date;
  readonly deck: string;
  readonly changes: readonly NoteChange[];
}

/** The old texts of notes, a file for each run. Nothing deletes them. */
export interface NoteBackups {
  /** Call it before the change in Anki, and do not change anything if it fails. Returns the path. */
  add(run: NoteChanges): Promise<Result<string, CliError>>;
  /** The runs in this deck, from the newest one. */
  list(deck: string): Promise<Result<readonly NoteBackup[], CliError>>;
}

/** Copies of the whole deck, for the case that the backups of notes do not help. */
export interface DeckCopies {
  /** `save` writes the deck to this path. Returns the path of the copy. */
  add<E>(
    at: Date,
    save: (path: string) => Promise<Result<undefined, E>>,
  ): Promise<Result<string, CliError | E>>;
}
