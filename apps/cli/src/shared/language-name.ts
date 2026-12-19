const names = new Intl.DisplayNames(["en"], { type: "language", fallback: "none" });

/** Returns `undefined` if it is not a BCP 47 code of a known language. */
export function languageName(code: string): string | undefined {
  try {
    return names.of(code);
  } catch {
    return undefined;
  }
}
