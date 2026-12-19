/** `en-GB` and `en` are the same language: both give `en`. */
export function primaryLanguage(code: string): string {
  return code.replace(/[-_].*$/u, "").toLowerCase();
}
