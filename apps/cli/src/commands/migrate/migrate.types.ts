import type { Result } from "@w2d/core";
import type { FoundNote, LabelChoice } from "@w2d/deck-anki-connect";
import type { NoteBackup } from "#adapters/note-backups/note-backup.schema.ts";
import type { NoteChange } from "#adapters/note-backups/note-backups.types.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

export interface MigrateRequest {
  /** Do not ask; `undo` takes the last run then. */
  readonly yes: boolean;
  /** Bring back the texts from before a run. */
  readonly undo: boolean;
  /** Instead of the one in the settings. */
  readonly deck?: string | undefined;
}

type Fields = Readonly<Record<string, string>>;

export interface MigrateDeps {
  readonly deck: string;
  readonly noteType: string;
  readonly labels: LabelChoice;
  readonly terminal: Terminal;
  readNotes(): Promise<Result<readonly FoundNote[], Diagnosis>>;
  /** Without the notes that are not in Anki any more. */
  readNotesById(ids: readonly number[]): Promise<Result<readonly FoundNote[], Diagnosis>>;
  updateNote(note: FoundNote, next: Fields): Promise<Result<undefined, Diagnosis>>;
  /** The copies return where they are. */
  copyDeck(at: Date): Promise<Result<string, CliError>>;
  backUpNotes(at: Date, changes: readonly NoteChange[]): Promise<Result<string, CliError>>;
  /** From the newest one. */
  listBackups(): Promise<Result<readonly NoteBackup[], CliError>>;
}
