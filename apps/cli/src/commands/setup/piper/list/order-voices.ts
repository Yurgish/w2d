import { primaryLanguage } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import { RECOMMENDED_VOICES } from "./recommended-voices.ts";

const QUALITY_ORDER = ["medium", "high", "low", "x_low"];

/** Recommended ones first, then those of the region of the user, then the better quality. */
export function orderVoices(voices: readonly Voice[], learningLang: string): Voice[] {
  const primary = primaryLanguage(learningLang);
  const recommended = (RECOMMENDED_VOICES[primary] ?? []).map(({ key }) => key);
  const region = new Intl.Locale(learningLang).maximize().region;
  const rank = ({ key, language, quality }: Voice) => {
    const place = recommended.indexOf(key);
    return [
      place === -1 ? recommended.length : place,
      language.endsWith(`-${region}`) ? 0 : 1,
      QUALITY_ORDER.indexOf(quality),
    ];
  };
  return voices
    .filter(({ language }) => primaryLanguage(language) === primary)
    .toSorted((a, b) => {
      const [x, y] = [rank(a), rank(b)];
      const difference = x.findIndex((value, index) => value !== y[index]);
      return difference === -1
        ? a.key.localeCompare(b.key)
        : (x[difference] ?? 0) - (y[difference] ?? 0);
    });
}
