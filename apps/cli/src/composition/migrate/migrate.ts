import type { DeckError, Result } from "@w2d/core";
import { err } from "@w2d/core";
import { exportDeck, readNotes, readNotesById, updateNote } from "@w2d/deck-anki-connect";
import { deckName } from "#adapters/config-file/deck-name.ts";
import { openDeckCopies } from "#adapters/note-backups/open-deck-copies.ts";
import { openNoteBackups } from "#adapters/note-backups/open-note-backups.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { MigrateRequest } from "#commands/migrate/migrate.types.ts";
import { migrateNotes } from "#commands/migrate/migrate-notes.ts";
import { undoMigration } from "#commands/migrate/undo-migration.ts";
import { diagnoseDeckError } from "#composition/anki/diagnose-deck-error.ts";
import { loadDeckSettings } from "#composition/anki/load-deck-settings.ts";
import { loadSettings } from "#composition/config/load-settings.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { MigrationOutcome } from "#present/migrate/migration.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

export async function migrate(
  request: MigrateRequest,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<MigrationOutcome, CliError>> {
  const config = await loadSettings(environment.configPath);
  if (!config.ok) {
    return config;
  }
  const { noteType, labels = "learning" } = await loadDeckSettings(config.value, environment);
  const deck = request.deck ?? deckName(config.value);
  const anki = { ...config.value.anki, deck };
  const deps = { apiKey: environment.env.W2D_ANKI_API_KEY };
  const folder = environment.noteBackupsFolder;
  const backups = openNoteBackups(folder);
  const copies = openDeckCopies(folder);

  const diagnose = <T>(result: Result<T, DeckError>): Result<T, Diagnosis> =>
    result.ok ? result : err(diagnoseDeckError(result.error, config.value.anki.url, environment));

  const run = request.undo ? undoMigration : migrateNotes;
  return run(request, {
    deck,
    noteType: noteType.name,
    labels,
    terminal,
    readNotes: async () => diagnose(await readNotes(anki, noteType.name, deps)),
    readNotesById: async (ids) => diagnose(await readNotesById(anki, ids, deps)),
    updateNote: async (note, next) => diagnose(await updateNote(anki, note, next, deps)),
    backUpNotes: (at, changes) => backups.add({ at, deck, changes }),
    listBackups: () => backups.list(deck),
    copyDeck: (at) =>
      copies.add(at, async (path) => {
        const saved = await exportDeck(anki, path, deps);
        return saved.ok
          ? saved
          : err({ code: "note_backup_failed", path, detail: saved.error.message });
      }),
  });
}
