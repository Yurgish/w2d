import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { AddedWord, AddInput } from "../add/add-word.types.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import { parseEntry } from "./parse-entry.ts";

/** Asks for words until an empty line or Ctrl+C. A failed word does not end the session. */
export async function runSession(
  terminal: Terminal,
  add: AddInput,
  onResult: (result: Result<AddedWord, CliError>) => void,
): Promise<Result<undefined, CliError>> {
  for (;;) {
    const text = await terminal.ask('Word, phrase, or "word | sentence" (empty to exit)');
    if (!text.ok) {
      return text.error.code === "cancelled" ? ok(undefined) : text;
    }
    if (!text.value.trim()) {
      return ok(undefined);
    }

    onResult(await add(parseEntry(text.value)));
  }
}
