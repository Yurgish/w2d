import { openLineFile } from "../shared/open-line-file.ts";
import type { History } from "./history.types.ts";

/**
 * Keeps the last `limit` lines in a file; with 0 they live only until exit.
 * A broken file gives one warning and never stops the work.
 */
export async function openHistory(
  path: string,
  limit: number,
  warn: (message: string) => void,
): Promise<History> {
  const shorten = (lines: readonly string[]) => withoutRepeats(lines).slice(-limit);
  const file = await openLineFile(path, {
    limit,
    shorten,
    onFail: (reason) => warn(`History is kept only until exit: ${reason}`),
  });
  let entries = shorten(file.lines);

  return {
    entries: () => entries,
    async add(line) {
      entries = shorten([...entries, line]);
      await file.append(line);
    },
  };
}

/** A repeated line keeps its last place. */
function withoutRepeats(lines: readonly string[]): string[] {
  return [...new Set(lines.toReversed())].reverse();
}
