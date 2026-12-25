import type { DeckSettings } from "@w2d/deck-anki-connect";
import { createNoteType, resolveLabels, resolveLayout } from "@w2d/deck-anki-connect";
import type { Config } from "#adapters/config-file/config.schema.ts";

/**
 * The only place that puts the look of the cards together, so every command has the same one.
 * `styles` are the user's own. The note type and the labels follow the language
 * that the user learns.
 */
export function createDeckSettings({ profile, cards, note }: Config, styles = ""): DeckSettings {
  const { nativeLang, learningLang } = profile;
  return {
    noteType: createNoteType(resolveLayout(cards, learningLang), learningLang, styles),
    labels: resolveLabels(cards, learningLang),
    profile: { nativeLang, learningLangs: [learningLang] },
    note,
  };
}
