import { setTimeout } from "node:timers/promises";
import type { ListProgress, LookupInput } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import {
  formatListProgress,
  formatPause,
  formatWord,
  LIST_CANCELLED,
} from "#present/add-list/format-progress.ts";

const SECOND_MS = 1000;

/** The counter of a list. It is hidden while the user answers a question. */
export function showListProgress(terminal: Pick<Terminal, "info" | "progress">) {
  const progress = terminal.progress(LIST_CANCELLED);
  let counter = "";
  let pauseText: string | undefined;
  let isAsking = false;

  function refresh(): void {
    if (!isAsking) {
      progress.show(pauseText ?? counter);
    }
  }

  return {
    update(now: ListProgress): void {
      counter = formatListProgress(now);
      refresh();
    },
    async pause(ms: number): Promise<void> {
      const end = Date.now() + ms;
      for (let left = ms; left > 0; left = end - Date.now()) {
        pauseText = formatPause(left);
        refresh();
        await setTimeout(Math.min(left, SECOND_MS));
      }
      pauseText = undefined;
      refresh();
    },
    async asking<T>(word: LookupInput, question: () => Promise<T>): Promise<T> {
      isAsking = true;
      progress.hide();
      terminal.info(formatWord(word));
      try {
        return await question();
      } finally {
        isAsking = false;
        refresh();
      }
    },
    hide: () => progress.hide(),
  };
}
