import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import type { ExistingNote } from "./deck-entry.types.ts";
import { splitTranslations } from "./split-translations.ts";

/** False also when the notes have no translations to compare with: then nothing proves it is new. */
export function isNewMeaning(
  { senses }: Analysis,
  existing: readonly Pick<ExistingNote, "senses">[],
): boolean {
  const known = new Set(existing.flatMap(({ senses }) => senses.flat()).map(lowerCase));
  const added = senses.flatMap(({ translations }) => translations.flatMap(splitTranslations));
  return known.size > 0 && !added.some((translation) => known.has(lowerCase(translation)));
}

function lowerCase(text: string): string {
  return text.toLowerCase();
}
