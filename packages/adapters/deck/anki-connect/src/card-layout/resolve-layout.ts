import { primaryLanguage } from "@w2d/core";
import type { CardLayout } from "./card-layout.types.ts";
import type { CardSettings, LayoutSettings } from "./card-settings.schema.ts";
import { DEFAULT_PRESET, PRESETS } from "./presets.ts";

/** The preset of a language starts anew: without it, the language keeps the common lists. */
export function resolveLayout(settings: CardSettings, language: string): CardLayout {
  const own = settings.byLanguage?.[primaryLanguage(language)] ?? {};
  const common = replaceLists(PRESETS[settings.preset ?? DEFAULT_PRESET], settings);
  return replaceLists(own.preset ? PRESETS[own.preset] : common, own);
}

function replaceLists(
  layout: CardLayout,
  { forward, reverse, senses }: LayoutSettings,
): CardLayout {
  return {
    forward: {
      front: forward?.front ?? layout.forward.front,
      back: forward?.back ?? layout.forward.back,
    },
    reverse: {
      front: reverse?.front ?? layout.reverse.front,
      back: reverse?.back ?? layout.reverse.back,
    },
    senses: senses ?? layout.senses,
  };
}
