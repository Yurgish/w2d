import { cleanSpaces } from "@w2d/core";

export function hasWord(text: string, word: string): boolean {
  return simplify(text).includes(simplify(word));
}

function simplify(text: string): string {
  return cleanSpaces(text).toLowerCase();
}
