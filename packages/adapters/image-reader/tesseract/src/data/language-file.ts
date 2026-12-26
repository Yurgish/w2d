import { primaryLanguage } from "@w2d/core";
import type { DataFile } from "./data-file.types.ts";
import { TRAINED_LANGUAGES } from "./trained-languages.ts";

/** `undefined` if there is no data for the language. */
export function languageFile(language: string): DataFile | undefined {
  const primary = primaryLanguage(language);
  const trained =
    TRAINED_LANGUAGES[primary] ?? TRAINED_LANGUAGES[`${primary}-${scriptOf(language)}`];
  if (!trained) {
    return undefined;
  }
  const name = `${trained.code}.traineddata.gz`;
  return {
    name,
    url: `https://cdn.jsdelivr.net/npm/@tesseract.js-data/${trained.code}@1.0.0/4.0.0_best_int/${name}`,
    sha256: trained.sha256,
  };
}

/** `zh-TW` is written in `Hant`, though its code does not say it. */
function scriptOf(language: string): string | undefined {
  return new Intl.Locale(language).maximize().script;
}
