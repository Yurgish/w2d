/** Drops repeated and empty values. */
export function unique(values: readonly string[]): string[] {
  return [...new Set(values)].filter((value) => value !== "");
}
