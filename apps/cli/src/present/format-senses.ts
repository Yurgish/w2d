import type { Sense } from "@w2d/core";

export function formatSenses(senses: readonly Pick<Sense, "translations">[]): string {
  return formatTranslations(senses.map(({ translations }) => translations));
}

/** `translations` are grouped by sense, as in a note and in the log. */
export function formatTranslations(translations: readonly (readonly string[])[]): string {
  return translations.map((ofSense) => ofSense.join(", ")).join("; ");
}
