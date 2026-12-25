import type { DeckSettings } from "@w2d/deck-anki-connect";
import { createNoteType, resolveLabels, resolveLayout } from "@w2d/deck-anki-connect";
import type { Config } from "#adapters/config-file/config.schema.ts";

/** The note type and the labels follow the language that the user learns. */
export function createDeckSettings({ profile, cards, note }: Config): DeckSettings {
  const { nativeLang, learningLang } = profile;
  return {
    noteType: createNoteType(resolveLayout(cards, learningLang), learningLang),
    labels: resolveLabels(cards, learningLang),
    profile: { nativeLang, learningLangs: [learningLang] },
    note,
  };
}
