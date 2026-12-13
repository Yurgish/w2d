const EDGE_QUOTES = /^["«»„“”]+|["«»„“”]+$/gu;
// Leading dots stay (".NET"), so only opening marks are removed at the start.
const EDGE_PUNCTUATION = /^[¿¡\s]+|[.,;:!?…\s]+$/gu;
// Only a wrapping pair: "run (out)" must keep its closing bracket.
const WRAPPING_BRACKETS = /^\(([^()]*)\)$|^\[([^[\]]*)\]$/u;

/** Makes spaces and Unicode uniform; keeps everything else. */
export function cleanSpaces(value: string): string {
  return value.normalize("NFC").replace(/\s+/gu, " ").trim();
}

/** Also removes quotes, punctuation, and brackets around a word or phrase. */
export function cleanTerm(value: string): string {
  let current = cleanSpaces(value);
  let previous: string;
  // Marks can be nested in any order, e.g. `(«word»),`.
  do {
    previous = current;
    current = current
      .replace(EDGE_PUNCTUATION, "")
      .replace(EDGE_QUOTES, "")
      .replace(WRAPPING_BRACKETS, "$1$2");
  } while (current !== previous);
  return current;
}
