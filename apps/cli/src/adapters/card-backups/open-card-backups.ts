import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Result } from "@w2d/core";
import { err, ok, primaryLanguage } from "@w2d/core";
import { hashLook } from "@w2d/deck-anki-connect";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";
import { SavedBackups } from "./card-backup.schema.ts";
import type { CardBackups } from "./card-backups.types.ts";

/** One is not enough: after a broken change it would be the half-changed look. */
const LIMIT = 3;

export function openCardBackups(folder: string): CardBackups {
  const pathOf = (language: string) => join(folder, `${primaryLanguage(language)}.json`);

  async function tryFile<T>(path: string, action: () => Promise<T>): Promise<Result<T, CliError>> {
    try {
      return ok(await action());
    } catch (error) {
      return err({ code: "card_backup_failed", path, detail: errorMessage(error) });
    }
  }

  return {
    read(language) {
      const path = pathOf(language);
      return tryFile(path, () => readBackups(path));
    },
    add(language, { old, next, restores }) {
      const path = pathOf(language);
      return tryFile(path, async () => {
        const { backups } = await readBackups(path);
        const added = {
          at: new Date().toISOString(),
          look: old.look,
          cards: old.cards ?? null,
        };
        const others = backups.filter(({ at }) => at !== restores?.at);
        const saved = { written: hashLook(next), backups: [added, ...others].slice(0, LIMIT) };
        await mkdir(folder, { recursive: true });
        // Written aside first, so a full disk does not take the good backups away.
        await writeFile(`${path}.new`, `${JSON.stringify(saved, null, 2)}\n`);
        await rename(`${path}.new`, path);
        return undefined;
      });
    },
  };
}

async function readBackups(path: string): Promise<SavedBackups> {
  try {
    return SavedBackups.parse(JSON.parse(await readFile(path, "utf8")));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return { backups: [] };
    }
    throw error;
  }
}
