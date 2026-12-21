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
