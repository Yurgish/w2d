import { styleText } from "node:util";
import type { ListProgress, LookupInput } from "@w2d/core";

const MAX_TEXT_LENGTH = 25;

export const CONTINUE_COMMAND = "w2d add --left";
export const LIST_CANCELLED = `Stopped with Esc or Ctrl+C. The rest is saved, go on with: ${CONTINUE_COMMAND}`;

export function formatListProgress({ done, active, waiting, total }: ListProgress): string {
  return [
    `${done} of ${total}`,
    active.map(({ text }) => shorten(text)).join(", "),
    waiting > 0 ? `${waiting} with a question` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

/** `total` is 0 until the first part is done: a short list has only one. */
export function formatFormatProgress(done: number, total: number): string {
  const text = "Dividing the list into words with the AI";
  return total > 1 ? `${text}: part ${Math.min(done + 1, total)} of ${total}` : text;
}

export function formatPause(ms: number): string {
  return `The AI takes no more requests now, going on in ${Math.ceil(ms / 1000)} s`;
}

/** Above a question: after a long list nobody remembers which word it is about. */
export function formatWord({ text, context }: LookupInput): string {
  return [styleText("bold", text), context && styleText("dim", context)].filter(Boolean).join("  ");
}

function shorten(text: string): string {
  return text.length > MAX_TEXT_LENGTH ? `${text.slice(0, MAX_TEXT_LENGTH)}…` : text;
}
