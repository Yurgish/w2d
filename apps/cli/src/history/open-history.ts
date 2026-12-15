import { appendFile, readFile, rename, writeFile } from "node:fs/promises";
import type { History } from "./history.types.ts";

// The lines may hold private sentences, so only the owner can read the file.
const FILE_MODE = 0o600;

/**
 * Keeps the last `limit` lines in a file; with 0 they live only until exit.
 * A broken file gives one warning and never stops the work.
 */
export async function openHistory(
  path: string,
  limit: number,
  warn: (message: string) => void,
): Promise<History> {
  let usesFile = limit > 0;
  let entries: readonly string[] = [];

  async function tryFile(action: () => Promise<void>): Promise<void> {
    if (!usesFile) {
      return;
    }
    try {
      await action();
    } catch (error) {
      usesFile = false;
      const reason = error instanceof Error ? error.message : String(error);
      warn(`History is kept only until exit: ${reason}`);
    }
  }

  await tryFile(async () => {
    const lines = await readLines(path);
    entries = withoutRepeats(lines).slice(-limit);
    if (lines.length > limit * 2) {
      await replaceFile(path, entries);
    }
  });

  return {
    entries: () => entries,
    async add(line) {
      entries = withoutRepeats([...entries, line]).slice(-limit);
      // Only append: another window may be writing to the same file.
      await tryFile(() => appendFile(path, `${line}\n`, { mode: FILE_MODE }));
    },
  };
}

async function readLines(path: string): Promise<string[]> {
  try {
    const text = await readFile(path, "utf8");
    return text.split(/\r?\n/u).filter((line) => line.trim() !== "");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

/** A repeated line keeps its last place. */
function withoutRepeats(lines: readonly string[]): string[] {
  return [...new Set(lines.toReversed())].reverse();
}

async function replaceFile(path: string, lines: readonly string[]): Promise<void> {
  const temporary = `${path}.${process.pid}.tmp`;
  await writeFile(temporary, `${lines.join("\n")}\n`, { mode: FILE_MODE });
  await rename(temporary, path);
}
