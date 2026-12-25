import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { restoreNote } from "@w2d/deck-anki-connect";
import type { NoteBackup } from "#adapters/note-backups/note-backup.schema.ts";
import { askBackup } from "#adapters/terminal/ask-backup.ts";
import type { MigrationOutcome } from "#present/migrate/migration.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { MigrateDeps, MigrateRequest } from "./migrate.types.ts";
import { writeNotes } from "./write-notes.ts";

/** Brings back the texts from before one run of `w2d migrate`. */
export async function undoMigration(
  { yes }: Pick<MigrateRequest, "yes">,
  deps: MigrateDeps,
): Promise<Result<MigrationOutcome, CliError>> {
  const { terminal } = deps;
  const backups = await deps.listBackups();
  if (!backups.ok) {
    return backups;
  }
  if (backups.value.length === 0) {
    return err({ code: "no_note_backup", deck: deps.deck });
  }
  const backup = await askBackup(
    "Bring back the notes as they were before which run?",
    backups.value,
    yes ? { ...terminal, interactive: false } : terminal,
    ({ notes }) => `, notes: ${notes.length}`,
  );
  return backup.ok ? ok(await restoreAll(backup.value, deps)) : backup;
}

async function restoreAll({ notes }: NoteBackup, deps: MigrateDeps): Promise<MigrationOutcome> {
  const found = await deps.terminal.withProgress("Reading the notes", () =>
    deps.readNotesById(notes.map(({ id }) => id)),
  );
  if (!found.ok) {
    return { state: "failed", diagnosis: found.error };
  }
  const byId = new Map(found.value.map((note) => [note.id, note]));
  const restored = notes.flatMap(({ id, word, ...before }) => {
    const note = byId.get(id);
    return note ? { note, word, ...restoreNote(note.fields, before) } : [];
  });
  const writes = restored.filter(({ next }) => Object.keys(next).length > 0);
  const problem = await writeNotes(
    writes,
    'Stopped. Run "w2d migrate --undo" again to bring back the rest',
    deps,
  );
  if (problem) {
    return { state: "undo_stopped", problem };
  }
  return {
    state: "undone",
    count: writes.length,
    changedLater: restored.flatMap(({ word, changedLater }) =>
      changedLater.length > 0 ? { word, fields: changedLater } : [],
    ),
    deleted: notes.flatMap(({ id, word }) => (byId.has(id) ? [] : word)),
  };
}
