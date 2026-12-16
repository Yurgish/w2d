import type { ExistingNote } from "@w2d/anki";
import type { Analysis } from "@w2d/core";

/** Shows both meanings, so the user can tell a repeated word from a new sense of it. */
export function describeDuplicate(
  word: string,
  { senses }: Analysis,
  existing: readonly Pick<ExistingNote, "senses">[],
): string {
  const example = senses[0]?.examples[0]?.text;
  return [
    `"${word}" is already in the deck`,
    ...existing.map((note) => `In the deck:  ${formatSenses(note.senses)}`),
    `New:          ${formatSenses(senses.map(({ translations }) => translations))}`,
    ...(example ? [`              ${example}`] : []),
  ].join("\n");
}

export function formatSenses(senses: readonly (readonly string[])[]): string {
  return senses.map((translations) => translations.join(", ")).join("; ");
}
