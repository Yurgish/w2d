import { cleanSpaces } from "#domain/input/clean-text.ts";
import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import { normalizeInput } from "#domain/input/normalize-input.ts";
import type { Profile } from "#domain/profile/profile.schema.ts";
import type { Result } from "#domain/shared/result.ts";
import { ok } from "#domain/shared/result.ts";
import { askStructured } from "#use-cases/shared/ask-structured.ts";
import { FormatAnswer } from "./format-answer.schema.ts";
import type { FormatDeps, FormatError, FormattedList } from "./format-list.types.ts";

/** An answer of the AI has a limit of length, so a long list goes in parts. */
const LINES_IN_PART = 100;

/**
 * Turns a list in any format into words to add, each once. The AI only divides the text:
 * a word it gives that the text does not have is left out.
 */
export async function formatList(
  text: string,
  { nativeLang, learningLangs }: Profile,
  { llm, prompt, onProgress }: FormatDeps,
): Promise<Result<FormattedList, FormatError>> {
  const parts = splitIntoParts(text);
  const words = new Map<string, LookupInput>();
  const invented: string[] = [];
  for (const [index, part] of parts.entries()) {
    const request = { text: part, nativeLang, learningLangs };
    const answer = await askStructured(llm, FormatAnswer, (problem) =>
      prompt.build(request, problem),
    );
    if (!answer.ok) {
      return answer;
    }
    for (const word of answer.value.words) {
      if (!contains(part, word.text)) {
        invented.push(word.text);
        continue;
      }
      const context = word.context !== null && contains(part, word.context) ? word.context : "";
      const normalized = normalizeInput({ text: word.text, context });
      if (normalized.ok) {
        words.set(
          JSON.stringify([normalized.value.text, normalized.value.context]),
          normalized.value,
        );
      }
    }
    onProgress?.(index + 1, parts.length);
  }
  return ok({ words: [...words.values()], invented });
}

function splitIntoParts(text: string): string[] {
  const lines = text.split(/\r?\n/u).filter((line) => line.trim() !== "");
  const parts: string[] = [];
  for (let start = 0; start < lines.length; start += LINES_IN_PART) {
    parts.push(lines.slice(start, start + LINES_IN_PART).join("\n"));
  }
  return parts;
}

/** Case and spaces only for the comparison: the word itself keeps them. */
function contains(text: string, part: string): boolean {
  const comparable = (value: string) => cleanSpaces(value).toLocaleLowerCase();
  return comparable(part) !== "" && comparable(text).includes(comparable(part));
}
