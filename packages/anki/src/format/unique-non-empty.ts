export function uniqueNonEmpty(values: readonly string[]): string[] {
  return [...new Set(values)].filter((value) => value !== "");
}
