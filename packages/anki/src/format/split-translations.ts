/** Reads one sense of the `Translation` field, where translations are joined by commas. */
export function splitTranslations(line: string): string[] {
  return line
    .split(/[,;]/u)
    .map((translation) => translation.trim())
    .filter((translation) => translation !== "");
}
