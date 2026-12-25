import { mkdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { err, ok } from "@w2d/core";
import { hashFields } from "@w2d/deck-anki-connect";
import { FILE_MODE } from "#adapters/lines-file/append-lines.ts";
import { errorMessage } from "#shared/error-message.ts";
import { backupName } from "./backup-name.ts";
import type { NoteBackup } from "./note-backup.schema.ts";
import type { NoteBackups } from "./note-backups.types.ts";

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
  };
}
