import { groupLines } from "./group-lines.ts";
import { levelLines } from "./level-lines.ts";
import { orderGroups } from "./order-groups.ts";
import type { TextLine } from "./text-line.types.ts";

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/** Lines stay lines, and an empty line stands between paragraphs, columns, and bubbles. */
export function arrangeLines(lines: readonly TextLine[]): string {
  const readable = lines.filter(({ text }) => LETTER_OR_DIGIT.test(text));
  return orderGroups(groupLines(levelLines(readable)))
    .map((group) => group.map(({ text }) => text.trim()).join("\n"))
    .join("\n\n");
}
