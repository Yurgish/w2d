/** Scripts that mix several alphabets and have no single Unicode name. */
const MIXED_SCRIPTS = new Set(["Jpan", "Kore", "Hans", "Hant"]);

export function nativeLetter(lang: string): RegExp | undefined {
  const { script } = new Intl.Locale(lang).maximize();
  if (script === undefined || MIXED_SCRIPTS.has(script)) {
    return undefined;
  }
  return new RegExp(`\\p{Script=${script}}`, "u");
}
