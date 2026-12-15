import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { AddedWord, AddInput } from "../add/add-word.types.ts";
import type { History } from "../history/history.types.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import { parseEntry } from "./parse-entry.ts";

/** Asks for words until an empty line or Ctrl+C. A failed word does not end the session. */
export async function runSession(
  terminal: Terminal,
  history: History,
  add: AddInput,
  onResult: (result: Result<AddedWord, CliError>) => void,
): Promise<Result<undefined, CliError>> {
  for (;;) {
    const text = await terminal.askWithHistory(
      'Word, phrase, or "word | sentence" (empty to exit)',
      history.entries(),
    );
    if (!text.ok) {
      return text.error.code === "cancelled" ? ok(undefined) : text;
    }
    if (!text.value.trim()) {
      return ok(undefined);
    }

    // Before the work, so that a failed word can be tried again.
    await history.add(text.value);
    onResult(await add(parseEntry(text.value)));
  }
}
