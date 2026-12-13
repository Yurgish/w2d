import { err, ok, type Result } from "../shared/result.ts";
import { cleanSpaces, cleanTerm } from "./clean-text.ts";
import type { LookupInput } from "./lookup-input.schema.ts";
import type { InputError } from "./normalize-input.types.ts";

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
