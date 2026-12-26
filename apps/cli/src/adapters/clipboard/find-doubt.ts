import type { ClipboardDoubt } from "./clipboard.types.ts";

const MAX_LENGTH = 300;
const LINK = /:\/\/|\bwww\./iu;
const LETTER = /\p{L}/u;
const DIGIT = /\d/u;
/** Marks of passwords and addresses that hardly ever stand inside a word. */
const SPECIAL_MARK = /[@#$%^&*_=+\\~<>{}]/u;
const MIN_SECRET_LENGTH = 8;

/** Only a guess: a password that is a plain word looks like any other word. */
export function findDoubt(text: string): ClipboardDoubt | undefined {
  if (looksPrivate(text)) {
    return "private";
  }
  return text.length > MAX_LENGTH ? "long" : undefined;
}

function looksPrivate(text: string): boolean {
  return LINK.test(text) || !LETTER.test(text) || text.split(/[\s-]+/u).some(looksSecret);
}

function looksSecret(part: string): boolean {
  if (part.length < MIN_SECRET_LENGTH || !LETTER.test(part)) {
    return false;
  }
  return SPECIAL_MARK.test(part) || DIGIT.test(part);
}
