import type { TextSegment } from "./split-by-target.types.ts";

/**
 * Splits an example into target and other pieces, so a client can highlight or
 * hide the target. Joined together, the pieces give the same text. Returns
 * `null` if some part is missing: the AI may have copied it inexactly.
 */
export function splitByTarget(text: string, parts: readonly string[]): TextSegment[] | null {
  if (parts.length === 0) return null;

  const segments: TextSegment[] = [];
  let end = 0;
  for (const part of parts) {
    const start = findPart(text, part, end);
    if (start === -1) return null;
    if (start > end) segments.push({ text: text.slice(end, start), isTarget: false });
    end = start + part.length;
    segments.push({ text: part, isTarget: true });
  }
  if (end < text.length) segments.push({ text: text.slice(end), isTarget: false });
  return segments;
}

/**
 * Prefers a whole word, so "up" is not found inside "cup". Any other match is
 * still good: Japanese and Chinese do not put spaces between words.
 */
function findPart(text: string, part: string, from: number): number {
  if (part === "") return -1;
  const first = text.indexOf(part, from);
  for (let start = first; start !== -1; start = text.indexOf(part, start + 1)) {
    const before = text.slice(0, start);
    const after = text.slice(start + part.length);
    if (!/[\p{L}\p{M}\p{N}]$/u.test(before) && !/^[\p{L}\p{M}\p{N}]/u.test(after)) return start;
  }
  return first;
}
