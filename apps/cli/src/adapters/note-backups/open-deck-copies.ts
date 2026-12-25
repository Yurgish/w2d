import { mkdir, readdir, rm, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { err, ok } from "@w2d/core";
import { errorMessage } from "#shared/error-message.ts";
import { backupName } from "./backup-name.ts";
import type { DeckCopies } from "./note-backups.types.ts";

/** They have the audio of the deck, so they are big. */
const LIMIT = 3;
const OUR_COPY = /^\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-\d{3}Z\.apkg$/u;

export function openDeckCopies(folder: string): DeckCopies {
  return {
    async add(at, save) {
      const path = resolve(folder, `${backupName(at)}.apkg`);
      try {
        await mkdir(folder, { recursive: true });
        const saved = await save(path);
        if (!saved.ok) {
          await rm(path, { force: true });
          return saved;
        }
        // Anki writes the file, and it may run on another computer.
        await stat(path);
        await deleteOldCopies(folder);
        return ok(path);
      } catch (error) {
        return err({ code: "note_backup_failed", path, detail: errorMessage(error) });
      }
    },
  };
}

async function deleteOldCopies(folder: string): Promise<void> {
  const copies = (await readdir(folder)).filter((name) => OUR_COPY.test(name)).toSorted();
  // One that is open somewhere stays until the next run: it is no reason to stop.
  await Promise.allSettled(copies.slice(0, -LIMIT).map((name) => rm(join(folder, name))));
}
