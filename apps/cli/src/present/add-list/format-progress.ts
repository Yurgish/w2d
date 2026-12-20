import { styleText } from "node:util";
import type { ListProgress, LookupInput } from "@w2d/core";

export const CONTINUE_COMMAND = "w2d add --left";
export const LIST_CANCELLED = `Stopped. Add the rest: ${CONTINUE_COMMAND}`;

export function formatListProgress({ done, waiting, total }: ListProgress): string {
  const questions = waiting > 0 ? ` (${waiting} need your answer)` : "";
  return `Adding words: ${done} of ${total}${questions}`;
}

export function formatPause(ms: number): string {
  return `The AI takes no more requests now, going on in ${Math.ceil(ms / 1000)} s`;
}

/** Above a question: after a long list nobody remembers which word it is about. */
export function formatWord({ text, context }: LookupInput): string {
  return [styleText("bold", text), context && styleText("dim", context)].filter(Boolean).join("  ");
}
