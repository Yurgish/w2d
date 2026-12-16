import { openLineFile } from "../shared/open-line-file.ts";
import type { AttemptLog } from "./log.types.ts";

/** Keeps about `limit` last attempts; with 0 it writes nothing. */
export async function openLog(
  path: string,
  limit: number,
  warn: (message: string) => void,
): Promise<AttemptLog> {
  const file = await openLineFile(path, {
    limit,
    shorten: (lines) => lines.slice(-limit),
    onFail: (reason) => warn(`The log is off until the next start: ${reason}`),
  });
  return { add: (attempt) => file.append(JSON.stringify(attempt)) };
}
