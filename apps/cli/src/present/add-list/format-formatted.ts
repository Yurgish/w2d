import type { LookupInput } from "@w2d/core";
import { formatWord } from "./format-progress.ts";

const MAX_SHOWN = 10;

/** The first words of a list that the AI has divided, so the user can judge it. */
export function formatPreview(words: readonly LookupInput[]): string {
  const shown = words.slice(0, MAX_SHOWN).map((word) => `  ${formatWord(word)}`);
  const more = words.length - shown.length;
  return [
    `The AI found ${count(words.length)}:`,
    ...shown,
    ...(more > 0 ? [`  …and ${more} more`] : []),
  ].join("\n");
}

export function formatInvented(words: readonly string[]): string {
  return `The AI gave words that the list does not have, so they are left out: ${words.join(", ")}`;
}

export function formatMixedLines(lines: readonly number[]): string {
  const shown = lines.slice(0, 3).join(", ");
  const more = lines.length > 3 ? ` and ${lines.length - 3} more` : "";
  return `Some lines look like several words: ${lines.length === 1 ? "line" : "lines"} ${shown}${more}`;
}

/** A path in a command to copy: with quotes if it has spaces. */
export function asArgument(path: string): string {
  return /\s/u.test(path) ? `"${path}"` : path;
}

export function count(words: number): string {
  return words === 1 ? "1 word" : `${words} words`;
}
