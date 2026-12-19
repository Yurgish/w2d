import type { Analysis, ExistingNote } from "@w2d/core";
import { formatSenses, formatTranslations } from "./format-senses.ts";

const LABEL_WIDTH = 14;

/** Shows both meanings, so the user can tell a repeated word from a new sense of it. */
export function describeDuplicate(
  word: string,
  { senses }: Analysis,
  existing: readonly Pick<ExistingNote, "senses">[],
): string {
  const lines = [`"${word}" is already in the deck`];
  for (const note of existing) {
    lines.push(formatRow("In the deck:", formatTranslations(note.senses)));
  }
  lines.push(formatRow("New:", formatSenses(senses)));

  const example = senses[0]?.examples[0]?.text;
  if (example) {
    lines.push(formatRow("", example));
  }
  return lines.join("\n");
}

function formatRow(label: string, text: string): string {
  return label.padEnd(LABEL_WIDTH) + text;
}
