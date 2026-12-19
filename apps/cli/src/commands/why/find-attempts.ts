import type { Result } from "@w2d/core";
import { Analysis, err, ok } from "@w2d/core";
import { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import { readLines } from "#adapters/attempt-log/read-lines.ts";
import type { CliError } from "#shared/cli-error.types.ts";

/** All attempts with this word, oldest first. Without a word, only the last attempt. */
export async function findAttempts(
  path: string,
  word?: string,
): Promise<Result<readonly Attempt[], CliError>> {
  let lines: readonly string[];
  try {
    lines = await readLines(path);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return err({ code: "log", message: `Cannot read the log: ${reason}` });
  }

  const attempts = lines.flatMap(parseAttempt);
  const found =
    word === undefined
      ? attempts.slice(-1)
      : attempts.filter((attempt) => wordsOf(attempt).includes(toKey(word)));
  if (found.length > 0) {
    return ok(found);
  }
  const message = word === undefined ? "The log is empty" : `"${word}" is not in the log`;
  return err({ code: "log", message });
}

/** Skips a line that is damaged or written by another version of the program. */
function parseAttempt(line: string): Attempt[] {
  try {
    const parsed = Attempt.safeParse(JSON.parse(line));
    return parsed.success ? [parsed.data] : [];
  } catch {
    return [];
  }
}

function wordsOf({ text, ai, result }: Attempt): string[] {
  const lemmas = ai.flatMap(({ answer }) => {
    const parsed = Analysis.safeParse(answer);
    return parsed.success ? [parsed.data.lemma] : [];
  });
  const notes = result.status === "finished" ? result.notes : [];
  const words = notes.flatMap((note) => (note.status === "failed" ? [] : [note.word]));
  return [text, ...lemmas, ...words].map(toKey);
}

function toKey(text: string): string {
  return text.normalize("NFC").trim().toLowerCase();
}
