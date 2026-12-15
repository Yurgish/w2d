import type { Analysis, Profile } from "@w2d/core";

/**
 * `detectedLanguage` describes the input. For a word in the native language the
 * analysis describes its equivalent in the active learning language.
 */
export function lemmaLanguage(
  { detectedLanguage }: Analysis,
  nativeLang: string,
  { learningLangs }: Profile,
): string {
  const isNative = primaryLanguage(detectedLanguage) === primaryLanguage(nativeLang);
  return (isNative ? learningLangs[0] : undefined) ?? detectedLanguage;
}

/** "en-GB" → "en" */
export function primaryLanguage(code: string): string {
  return code.replace(/[-_].*$/u, "").toLowerCase();
}
