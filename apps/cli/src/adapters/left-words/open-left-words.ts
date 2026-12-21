import { rm } from "node:fs/promises";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { appendLines } from "#adapters/lines-file/append-lines.ts";
import { readLines } from "#adapters/lines-file/read-lines.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";
import { wordKey } from "#shared/word-key.ts";
import { LeftWordLine } from "./left-word.schema.ts";
import type { LeftWord, LeftWords } from "./left-words.types.ts";

/** The file goes away with the last word. */
export function openLeftWords(path: string): LeftWords {
  const append = (lines: readonly LeftWordLine[]) => appendLines(path, lines);

  async function tryFile<T>(action: () => Promise<T>): Promise<Result<T, CliError>> {
    try {
      return ok(await action());
    } catch (error) {
      return err({ code: "left_words_failed", path, detail: errorMessage(error) });
    }
  }

  return {
    list: () =>
      tryFile(async () => {
        const words = collectWords(await readLines(path));
        if (words.length === 0) {
          await rm(path, { force: true });
        }
        return words;
      }),
    save: (words) =>
      tryFile(async () => {
        const since = new Date().toISOString();
        await append(words.map(({ text, context }) => ({ text, context, since })));
        return undefined;
      }),
    finish: ({ text, context }) =>
      tryFile(async () => {
        await append([{ text, context, done: true }]);
        return undefined;
      }),
  };
}

function collectWords(lines: readonly string[]): LeftWord[] {
  const left = new Map<string, LeftWord>();
  for (const line of lines) {
    const { text, context, ...state } = LeftWordLine.parse(JSON.parse(line));
    const word = { text, ...(context !== undefined && { context }) };
    const key = wordKey(word);
    if ("done" in state) {
      left.delete(key);
    } else if (!left.has(key)) {
      left.set(key, { word, since: state.since });
    }
  }
  return [...left.values()];
}
