interface Word {
  readonly text: string;
  /** How sure the engine is, from 0 to 100. */
  readonly confidence: number;
}

/** In the table of the engine: a page, a block, a paragraph, a line, and a word have their own rows. */
const WORD_LEVEL = "5";

const CLEAR = 60;
/** Branches and windows look like one or two letters, so a short word has to be clearer. */
const CLEAR_SHORT = 90;
const LONG_WORD = /\p{L}{3}|[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}]/u;
const SHORT_WORD = /\p{L}{2}/u;

/**
 * The text without what the engine "sees" where there are no letters. `table` is its answer as TSV.
 * Lines stay lines, and an empty line stands between paragraphs.
 */
export function keepClearText(table: string): string {
  const paragraphs = [...readParagraphs(table).values()].map((lines) =>
    joinFilled([...lines.values()].map(clearPart), "\n"),
  );
  return joinFilled(paragraphs, "\n\n");
}

function joinFilled(parts: readonly string[], separator: string): string {
  return parts.filter((part) => part !== "").join(separator);
}

function readParagraphs(table: string): Map<string, Map<string, Word[]>> {
  const paragraphs = new Map<string, Map<string, Word[]>>();
  for (const row of table.split("\n")) {
    const [level, page, block, paragraph, line = "", , , , , , confidence, text = ""] =
      row.split("\t");
    if (level !== WORD_LEVEL) {
      continue;
    }
    const id = [page, block, paragraph].join();
    const lines = paragraphs.get(id) ?? new Map<string, Word[]>();
    const words = lines.get(line) ?? [];
    words.push({ text, confidence: Number(confidence) });
    paragraphs.set(id, lines.set(line, words));
  }
  return paragraphs;
}

/**
 * From the first real word to the last one, and what looks like text next to them. An unclear word
 * stays there: the user can fix it, but would not notice that it is gone.
 */
function clearPart(line: readonly Word[]): string {
  let start = line.findIndex(isRealWord);
  if (start === -1) {
    return "";
  }
  let end = line.findLastIndex(isRealWord);
  while (looksLikeText(line[start - 1])) {
    start -= 1;
  }
  while (looksLikeText(line[end + 1])) {
    end += 1;
  }
  return line
    .slice(start, end + 1)
    .map(({ text }) => text)
    .join(" ");
}

function isRealWord({ text, confidence }: Word): boolean {
  return (
    (confidence >= CLEAR && LONG_WORD.test(text)) ||
    (confidence >= CLEAR_SHORT && SHORT_WORD.test(text))
  );
}

function looksLikeText(word: Word | undefined): boolean {
  return word !== undefined && (word.confidence >= CLEAR || LONG_WORD.test(word.text));
}
