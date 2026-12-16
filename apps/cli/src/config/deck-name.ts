import { primaryLanguage } from "@w2d/core";
import type { Config } from "./config.schema.ts";

/** The environment wins over the file, as with the provider and the model. */
export function deckName({ anki, profile }: Config, env: NodeJS.ProcessEnv): string {
  const { learningLang, nativeLang } = profile;
  const ofPair = `words2deck::${primaryLanguage(learningLang)}-${primaryLanguage(nativeLang)}`;
  return env.W2D_ANKI_DECK || (anki.deck ?? ofPair);
}
