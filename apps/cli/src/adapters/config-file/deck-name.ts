import { primaryLanguage } from "@w2d/core";
import type { Config } from "./config.schema.ts";
import { section } from "./section.ts";

/** Trims each part of `a::b`; `undefined` if a part is empty. */
export function normalizeDeckName(name: string): string | undefined {
  const parts = name.split("::").map((part) => part.trim());
  return parts.includes("") ? undefined : parts.join("::");
}

/** Without `anki.deck`, the name of the deck that setup did not choose yet. */
export function deckName({ anki, profile }: Config): string {
  const { learningLang, nativeLang } = profile;
  return anki.deck ?? `words2deck::${primaryLanguage(learningLang)}-${primaryLanguage(nativeLang)}`;
}

export function withDeck(file: Record<string, unknown>, deck: string): Record<string, unknown> {
  return { ...file, anki: { ...section(file.anki), deck } };
}
