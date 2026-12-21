import { randomUUID } from "node:crypto";
import { rename, writeFile } from "node:fs/promises";
import { appendLines, FILE_MODE } from "#adapters/lines-file/append-lines.ts";
import { readLines } from "#adapters/lines-file/read-lines.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";
import type { AttemptLog } from "./log.types.ts";

/**
 * Keeps about `limit` last attempts; with 0 it does not use the file at all.
 * A broken file gives one warning and never stops the work.
 */
export async function openLog(
  path: string,
  limit: number,
  warn: (error: CliError) => void,
): Promise<AttemptLog> {
  let usesFile = limit > 0;

  async function tryFile(action: () => Promise<void>): Promise<void> {
    if (!usesFile) {
      return;
    }
    try {
      await action();
    } catch (error) {
      usesFile = false;
      warn({ code: "log_turned_off", detail: errorMessage(error) });
    }
  }

  await tryFile(async () => {
    const lines = await readLines(path);
    if (lines.length > limit * 2) {
      await replaceFile(path, lines.slice(-limit));
    }
  });

  return {
    add: (attempt) => tryFile(() => appendLines(path, [attempt])),
  };
}

async function replaceFile(path: string, lines: readonly string[]): Promise<void> {
  const temporary = `${path}.${randomUUID()}.tmp`;
  await writeFile(temporary, `${lines.join("\n")}\n`, { mode: FILE_MODE });
  await rename(temporary, path);
}
