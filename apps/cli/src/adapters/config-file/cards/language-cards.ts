import { primaryLanguage } from "@w2d/core";
import type { CardSettings, LayoutSettings } from "@w2d/deck-anki-connect";

/** The settings that only this language has. */
export function languageCards(cards: CardSettings, language: string): LayoutSettings | undefined {
  return cards.byLanguage?.[primaryLanguage(language)];
}

/** `own` replaces all the settings of the language; without it, the language has only the common ones. */
export function withLanguageCards(
  cards: CardSettings,
  language: string,
  own: LayoutSettings | undefined,
): CardSettings {
  const { [primaryLanguage(language)]: _, ...others } = cards.byLanguage ?? {};
  return {
    ...cards,
    byLanguage: own ? { ...others, [primaryLanguage(language)]: own } : others,
  };
}
