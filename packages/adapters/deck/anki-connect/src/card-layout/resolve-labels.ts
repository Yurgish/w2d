import { primaryLanguage } from "@w2d/core";
import type { LabelChoice } from "#labels/label-choice.schema.ts";
import type { CardSettings } from "./card-settings.schema.ts";
import { DEFAULT_PRESET, PRESET_LABELS } from "./presets.ts";

/** Like the lists: what is set wins over the preset, and a preset of a language starts anew. */
export function resolveLabels(settings: CardSettings, language: string): LabelChoice {
  const own = settings.byLanguage?.[primaryLanguage(language)];
  if (own?.labels) {
    return own.labels;
  }
  return own?.preset
    ? PRESET_LABELS[own.preset]
    : (settings.labels ?? PRESET_LABELS[settings.preset ?? DEFAULT_PRESET]);
}
