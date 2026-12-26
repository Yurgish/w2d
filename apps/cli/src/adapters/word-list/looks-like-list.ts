import { CONTEXT_SEPARATOR } from "./parse-word-list.ts";

const MAX_WORDS_IN_LINE = 4;
const PART_OF_TEXT_END = /[.,!?…:;-]$/u;

/** Only a guess: short lines without marks at the end are a list, the others a text that was cut into lines. */
export function looksLikeList(lines: readonly string[]): boolean {
  return lines.every((line) => line.includes(CONTEXT_SEPARATOR) || isShortItem(line.trim()));
}

function isShortItem(line: string): boolean {
  return !PART_OF_TEXT_END.test(line) && line.split(/\s+/u).length <= MAX_WORDS_IN_LINE;
}
