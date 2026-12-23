import type { LookupInput, Result } from "@w2d/core";
import { addWords } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";
import type { ListReport, WordOutcome } from "#shared/list-report.types.ts";
import { wordKey } from "#shared/word-key.ts";
import type { AddListDeps, AddOne } from "./add-list.types.ts";
import { showListProgress } from "./show-list-progress.ts";
import { sortResult } from "./sort-result.ts";

/** Adds the words, and keeps those that could not be added for the next time. */
export async function addList(
  words: readonly LookupInput[],
  { parallel, user, terminal, looksUpAudio, leftWords, checkDeck, createAdd }: AddListDeps,
): Promise<ListReport> {
  const outcomes = new Map<string, WordOutcome>();
  let fileError: CliError | undefined;
  const noteFileError = (done: Result<unknown, CliError>) => {
    fileError ??= done.ok ? undefined : done.error;
  };

  noteFileError(await leftWords.save(words));
  let stopped = await checkDeck();
  if (!stopped) {
    const progress = showListProgress(terminal, looksUpAudio);
    const add = createAdd((ms) => progress.pause(ms));
    await addWords<WordOutcome>(words, {
      parallel,
      user,
      add: (word, postponed) => addSafely(add, word, postponed),
      shouldStop(outcome) {
        stopped ??= outcome.kind === "left" && outcome.stopsList ? outcome.error : undefined;
        return stopped !== undefined;
      },
      async onResult(word, outcome) {
        outcomes.set(wordKey(word), outcome);
        progress.finish(word, outcome);
        if (outcome.kind !== "left") {
          noteFileError(await leftWords.finish(word));
        }
      },
      onPostponed: (word) => progress.postpone(word),
      onProgress: (now) => progress.update(now),
      asking: (word, question) => progress.asking(word, question),
    });
    progress.hide();
  }

  const left = await leftWords.list();
  noteFileError(left);
  const inList = new Set(words.map(wordKey));
  const others = left.ok ? left.value.filter(({ word }) => !inList.has(wordKey(word))) : [];
  const [oldest] = others;
  return {
    words: words.map((word) => ({
      text: word.text,
      outcome: outcomes.get(wordKey(word)) ?? { kind: "left" },
    })),
    stopped,
    earlier: oldest && { count: others.length, since: oldest.since },
    fileError,
  };
}

/** A bug that one word finds must not stop the others. */
async function addSafely(add: AddOne, ...args: Parameters<AddOne>): Promise<WordOutcome> {
  try {
    return sortResult(await add(...args));
  } catch (error) {
    return sortResult({ ok: false, error: { code: "unexpected", detail: errorMessage(error) } });
  }
}
