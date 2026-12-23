import { CONTEXT_SEPARATOR } from "./parse-word-list.ts";

const LIST_MARK = /^\s*(?:\d+[.)]|[-*•])\s/u;
const LIST_SEPARATOR = /[\t;]/u;
const CODE_OR_LINK = /[{}<>=]|:\/\//u;
const LETTER = /\p{L}/u;
const MIN_COMMA_PARTS = 3;
const MAX_WORDS_IN_PART = 3;
const MAX_WORDS_WITHOUT_END = 12;
const SENTENCE_END = /[.!?…]/u;

/**
 * Numbers of the lines that do not look like one word, phrase, or sentence: `apple, pear, plum`,
 * `1. apple`, many words with no end of a sentence, no letters, code, or a link.
 * Only a guess: `easy come, easy go` and a sentence with a comma are one item and pass.
 */
export function findMixedLines(text: string): number[] {
  return text.split(/\r?\n/u).flatMap((line, index) => {
    const [words = ""] = line.split(CONTEXT_SEPARATOR);
    return isMixed(words) ? [index + 1] : [];
  });
}

function isMixed(words: string): boolean {
  if (words.trim() === "") {
    return false;
  }
  return (
    !LETTER.test(words) ||
    CODE_OR_LINK.test(words) ||
    LIST_MARK.test(words) ||
    LIST_SEPARATOR.test(words) ||
    isListWithCommas(words) ||
    isListWithSpaces(words)
  );
}

/** A long sentence nearly always ends with a mark; a list of words does not. */
function isListWithSpaces(words: string): boolean {
  return countWords(words) > MAX_WORDS_WITHOUT_END && !SENTENCE_END.test(words);
}

function isListWithCommas(words: string): boolean {
  const parts = words.split(",");
  return (
    parts.length >= MIN_COMMA_PARTS &&
    parts.every((part) => {
      const count = countWords(part);
      return count >= 1 && count <= MAX_WORDS_IN_PART;
    })
  );
}

function countWords(text: string): number {
  return text.trim().split(/\s+/u).filter(Boolean).length;
}
