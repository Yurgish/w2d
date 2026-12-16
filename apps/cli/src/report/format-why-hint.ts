import { styleText } from "node:util";

export function formatWhyHint(word: string): string {
  const isSafe = /^[\p{L}\p{M}\p{N} -]+$/u.test(word);
  return styleText("dim", `Details: w2d why ${isSafe ? word : `"${word}"`}`);
}
