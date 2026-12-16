import { appendFile, rename, writeFile } from "node:fs/promises";
import type { LineFile, LineFileOptions } from "./line-file.types.ts";
import { readLines } from "./read-lines.ts";

// The lines may hold private sentences, so only the owner can read the file.
const FILE_MODE = 0o600;

/** A broken file never stops the work. */
export async function openLineFile(
  path: string,
  { limit, shorten, onFail }: LineFileOptions,
): Promise<LineFile> {
  let usesFile = limit > 0;
  let lines: readonly string[] = [];

  async function tryFile(action: () => Promise<void>): Promise<void> {
    if (!usesFile) {
      return;
    }
    try {
      await action();
    } catch (error) {
      usesFile = false;
      onFail(error instanceof Error ? error.message : String(error));
    }
  }

  await tryFile(async () => {
    lines = await readLines(path);
    if (lines.length > limit * 2) {
      await replaceFile(path, shorten(lines));
    }
  });

  return {
    lines,
    // Only append: another window may be writing to the same file.
    append: (line) => tryFile(() => appendFile(path, `${line}\n`, { mode: FILE_MODE })),
  };
}

async function replaceFile(path: string, lines: readonly string[]): Promise<void> {
  const temporary = `${path}.${process.pid}.tmp`;
  await writeFile(temporary, `${lines.join("\n")}\n`, { mode: FILE_MODE });
  await rename(temporary, path);
}
