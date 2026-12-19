/** For showing a field outside Anki. The user may have edited it, so any tag can occur. */
export function htmlToLines(html: string): string[] {
  return html
    .replaceAll(/<br\s*\/?>|<\/(?:li|div|p)>/giu, "\n")
    .replaceAll(/<[^>]*>/gu, "")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
}
