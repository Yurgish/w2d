import { z } from "zod";
import { err, ok, type Result } from "../shared/result.ts";

/** What every client passes to core, whatever the text came from. */
export const LookupInput = z.object({
  text: z.string(),
  /** Sentence the text was taken from. */
  context: z.string().optional(),
  /** The part of `text` to learn, when `text` is longer than the target. */
  highlight: z.string().optional(),
  /** BCP 47 code; detected when missing. */
  sourceLang: z.string().optional(),
  /** BCP 47 code; taken from the profile when missing. */
  targetLang: z.string().optional(),
});
export type LookupInput = z.infer<typeof LookupInput>;

export type InputError = { readonly code: "empty_input" };

const EDGE_QUOTES = /^["«»„“”]+|["«»„“”]+$/gu;
// Leading dots stay (".NET"), so only opening marks are removed at the start.
const EDGE_PUNCTUATION = /^[¿¡\s]+|[.,;:!?…\s]+$/gu;
// Only a wrapping pair: "run (out)" must keep its closing bracket.
const WRAPPING_BRACKETS = /^\(([^()]*)\)$|^\[([^[\]]*)\]$/u;

function cleanSpaces(value: string): string {
  return value.normalize("NFC").replace(/\s+/gu, " ").trim();
}

function cleanTerm(value: string): string {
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

/**
 * Cleans user input without changing its meaning. Case is kept on purpose:
 * "March" and "march" are different words. Context keeps its punctuation
 * because it is shown on the card as a sentence.
 */
export function normalizeInput(input: LookupInput): Result<LookupInput, InputError> {
  const { context: rawContext, highlight: rawHighlight, ...rest } = input;

  const text = cleanTerm(input.text);
  if (text === "") return err({ code: "empty_input" });

  const context = rawContext === undefined ? "" : cleanSpaces(rawContext);
  const highlight = rawHighlight === undefined ? "" : cleanTerm(rawHighlight);

  return ok({
    ...rest,
    text,
    ...(context !== "" && { context }),
    ...(highlight !== "" && { highlight }),
  });
}
