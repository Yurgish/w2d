import { primaryLanguage } from "@w2d/core";
import type { Config } from "./config.schema.ts";

export function deckName({ anki, profile }: Config): string {
  const { learningLang, nativeLang } = profile;
  return anki.deck ?? `words2deck::${primaryLanguage(learningLang)}-${primaryLanguage(nativeLang)}`;
}
