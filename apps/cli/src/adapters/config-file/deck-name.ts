import { primaryLanguage } from "@w2d/core";
import type { Config } from "./config.schema.ts";

/** Without `anki.deck`, the name of the deck that setup did not choose yet. */
export function deckName({ anki, profile }: Config): string {
  const { learningLang, nativeLang } = profile;
  return anki.deck ?? `words2deck::${primaryLanguage(learningLang)}-${primaryLanguage(nativeLang)}`;
}
