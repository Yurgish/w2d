import { primaryLanguage } from "@w2d/core";

const names = new Intl.DisplayNames(["en"], { type: "language" });

/** Wiktionary describes these languages together. */
const SERBO_CROATIAN = new Set(["sr", "hr", "bs"]);

/** The title of the section about the language on an English Wiktionary page. */
export function languageHeading(code: string): string {
  const language = primaryLanguage(code);
  return SERBO_CROATIAN.has(language) ? "Serbo-Croatian" : (names.of(language) ?? language);
}
