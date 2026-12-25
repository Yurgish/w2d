import { primaryLanguage } from "@w2d/core";
import type { LabelChoice } from "#labels/label-choice.schema.ts";
import type { CardSettings } from "./card-settings.schema.ts";

/** Not a part of a preset, so a preset of a language does not reset it. */
export function resolveLabels(settings: CardSettings, language: string): LabelChoice {
  return settings.byLanguage?.[primaryLanguage(language)]?.labels ?? settings.labels ?? "learning";
}
