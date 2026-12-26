import { cleanSpaces } from "./clean-text.ts";

const PARAGRAPH_END = /\n\s*\n/u;
const HYPHEN_AT_LINE_END = /(?<=\p{L})-\s*\n\s*(?=\p{Ll})/gu;
/** Chinese and Japanese have no spaces between words, but a line end or a text reader adds them. */
const SPACE_IN_CJK =
  /(?<=[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}。、])\s+(?=[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}。、])/gu;

/** For a text cut into lines, as in a picture: "Prü-⏎fung" becomes "Prüfung". An empty line ends a sentence. */
export function splitIntoSentences(text: string): string[] {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "sentence" });
  return text
    .replaceAll("\r\n", "\n")
    .split(PARAGRAPH_END)
    .map(joinLines)
    .flatMap((paragraph) => [...segmenter.segment(paragraph)])
    .map(({ segment }) => segment.trim())
    .filter((sentence) => sentence !== "");
}

function joinLines(paragraph: string): string {
  return cleanSpaces(paragraph.replaceAll(HYPHEN_AT_LINE_END, "")).replaceAll(SPACE_IN_CJK, "");
}
