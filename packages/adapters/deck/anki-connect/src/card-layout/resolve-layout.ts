import { primaryLanguage } from "@w2d/core";
import { mapCards } from "#card-kinds/map-cards.ts";
import type { CardLayout } from "./card-layout.types.ts";
import type { CardSettings, LayoutSettings } from "./card-settings.schema.ts";
import { DEFAULT_PRESET, PRESETS } from "./presets.ts";

/** The preset of a language starts anew: without it, the language keeps the common lists. */
export function resolveLayout(settings: CardSettings, language: string): CardLayout {
  const own = settings.byLanguage?.[primaryLanguage(language)] ?? {};
  const common = replaceLists(PRESETS[settings.preset ?? DEFAULT_PRESET], settings);
  return replaceLists(own.preset ? PRESETS[own.preset] : common, own);
}

function replaceLists(layout: CardLayout, settings: LayoutSettings): CardLayout {
  return {
    ...mapCards(({ id }) => ({
      front: settings[id]?.front ?? layout[id].front,
      back: settings[id]?.back ?? layout[id].back,
    })),
    senses: settings.senses ?? layout.senses,
    folded: settings.folded ?? layout.folded,
  };
}
