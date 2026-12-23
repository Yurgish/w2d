import type { LookupInput, Result } from "@w2d/core";
import { err, normalizeInput, ok } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import { wordKey } from "#shared/word-key.ts";

export const CONTEXT_SEPARATOR = "|";

/** One word or phrase on a line, with its sentence after `|`. A repeated line counts once. */
export function parseWordList(list: string): Result<readonly LookupInput[], CliError> {
  const words = new Map<string, LookupInput>();
  for (const [index, line] of list.split(/\r?\n/u).entries()) {
    if (line.trim() === "") {
      continue;
    }
    const [text = "", ...context] = line.split(CONTEXT_SEPARATOR);
    const word = normalizeInput({ text, context: context.join(CONTEXT_SEPARATOR) });
    if (!word.ok) {
      return err({ code: "list_line_without_word", line: index + 1 });
    }
    words.set(wordKey(word.value), word.value);
  }
  return words.size > 0 ? ok([...words.values()]) : err({ code: "list_empty" });
}
