import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import { primaryLanguage } from "#domain/shared/primary-language.ts";
import type { Profile } from "./profile.schema.ts";

/**
 * `detectedLanguage` describes the input. For a word in the native language the
 * analysis describes its equivalent in the active learning language.
 * The code from the profile is preferred: the AI says `en` where the user wants `en-GB`.
 */
export function lemmaLanguage(
  { detectedLanguage }: Analysis,
  nativeLang: string,
  { learningLangs }: Profile,
): string {
  const detected = primaryLanguage(detectedLanguage);
  const learned =
    detected === primaryLanguage(nativeLang)
      ? learningLangs[0]
      : learningLangs.find((language) => primaryLanguage(language) === detected);
  return learned ?? detectedLanguage;
}
