/** Translations of one sense can come joined by commas or semicolons. */
export function splitTranslations(line: string): string[] {
  return line
    .split(/[,;]/u)
    .map((translation) => translation.trim())
    .filter((translation) => translation !== "");
}
