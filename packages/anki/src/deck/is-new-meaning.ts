import type { Analysis } from "@w2d/core";
import { splitTranslations } from "../format/split-translations.ts";
import type { ExistingNote } from "./open-deck.types.ts";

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
