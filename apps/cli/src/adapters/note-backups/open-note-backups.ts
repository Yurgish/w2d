import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { err, ok } from "@w2d/core";
import { hashFields } from "@w2d/deck-anki-connect";
import { FILE_MODE } from "#adapters/lines-file/append-lines.ts";
import { errorMessage } from "#shared/error-message.ts";
import { backupName } from "./backup-name.ts";
import { NoteBackup } from "./note-backup.schema.ts";
import type { NoteBackups } from "./note-backups.types.ts";

const OUR_BACKUP = /^\d{4}-\d\d-\d\dT[\d-]+Z\.json$/u;

export function openNoteBackups(folder: string): NoteBackups {
  return {
    async add({ at, deck, changes }) {
      const path = join(folder, `${backupName(at)}.json`);
      const backup: NoteBackup = {
        at: at.toISOString(),
        deck,
        notes: changes.map(({ id, word, old, next }) => ({
          id,
          word,
          old: { ...old },
          written: hashFields(next),
        })),
      };
      try {
        await mkdir(folder, { recursive: true });
        // Written aside first, so a half of a file never looks like a backup.
        await writeFile(`${path}.new`, `${JSON.stringify(backup, null, 2)}\n`, { mode: FILE_MODE });
        await rename(`${path}.new`, path);
        return ok(path);
      } catch (error) {
        return err({ code: "note_backup_failed", path, detail: errorMessage(error) });
      }
    },
    async list(deck) {
      const backups: NoteBackup[] = [];
      for (const name of await listNames(folder)) {
        const path = join(folder, name);
        try {
          backups.push(NoteBackup.parse(JSON.parse(await readFile(path, "utf8"))));
        } catch (error) {
          // If it were skipped, an older run would be undone instead.
          return err({ code: "note_backup_unreadable", path, detail: errorMessage(error) });
        }
      }
      return ok(backups.filter((backup) => backup.deck === deck));
    },
  };
}

/** From the newest one. */
async function listNames(folder: string): Promise<string[]> {
  const names = await readdir(folder).catch((): string[] => []);
  return names
    .filter((name) => OUR_BACKUP.test(name))
    .toSorted()
    .toReversed();
}
