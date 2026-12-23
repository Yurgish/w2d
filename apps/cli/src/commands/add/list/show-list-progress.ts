import { setTimeout } from "node:timers/promises";
import type { ListProgress, LookupInput } from "@w2d/core";
import type { LineMark, Terminal } from "#adapters/terminal/terminal.types.ts";
import { formatLegend, formatOutcome, formatPostponed } from "#present/add-list/format-outcome.ts";
import {
  formatListProgress,
  formatPause,
  formatWord,
  LIST_CANCELLED,
} from "#present/add-list/format-progress.ts";
import type { WordOutcome } from "#shared/list-report.types.ts";

const SECOND_MS = 1000;
const MARKS = {
  added: "done",
  known: "skipped",
  rejected: "failed",
  left: "failed",
} as const satisfies Record<WordOutcome["kind"], LineMark>;

/** A line for each word, and what is going on now under them. A question hides both. */
export function showListProgress(
  terminal: Pick<Terminal, "interactive" | "info" | "line" | "progress">,
  looksUpAudio: boolean,
) {
  if (terminal.interactive) {
    terminal.info(formatLegend(looksUpAudio));
  }
  const progress = terminal.progress(LIST_CANCELLED);
  let current = "";
  let pause: string | undefined;
  let isAsking = false;
  let lines: { readonly mark: LineMark; readonly text: string }[] = [];

  function refresh(): void {
    if (isAsking) {
      return;
    }
    if (lines.length > 0) {
      progress.hide();
      for (const { mark, text } of lines) {
        terminal.line(mark, text);
      }
      lines = [];
    }
    progress.show(pause ?? current);
  }

  function addLine(mark: LineMark, text: string): void {
    lines.push({ mark, text });
    refresh();
  }

  return {
    update(now: ListProgress): void {
      current = formatListProgress(now);
      refresh();
    },
    postpone: (word: LookupInput) => addLine("question", formatPostponed(word, looksUpAudio)),
    finish: (word: LookupInput, outcome: WordOutcome) =>
      addLine(MARKS[outcome.kind], formatOutcome(word.text, outcome, looksUpAudio)),
    async pause(ms: number): Promise<void> {
      const end = Date.now() + ms;
      for (let left = ms; left > 0; left = end - Date.now()) {
        pause = formatPause(left);
        refresh();
        await setTimeout(Math.min(left, SECOND_MS));
      }
      pause = undefined;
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
