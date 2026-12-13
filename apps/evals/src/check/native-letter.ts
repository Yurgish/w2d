/** Scripts that mix several alphabets and have no single Unicode name. */
const MIXED_SCRIPTS = ["Jpan", "Kore", "Hans", "Hant"];

/** Matches a letter of the script the language is written in, e.g. Cyrillic for `uk`. */
export function nativeLetter(lang: string): RegExp | undefined {
  const { script } = new Intl.Locale(lang).maximize();
  if (script === undefined || MIXED_SCRIPTS.includes(script)) return undefined;
  return new RegExp(`\\p{Script=${script}}`, "u");
}
