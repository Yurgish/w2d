import type { Analysis, LookupInput } from "@w2d/core";
import { primaryLanguage, splitByTarget } from "@w2d/core";
import type { Expectation } from "../cases/eval-set.schema.ts";
import { nativeLetter } from "./native-letter.ts";

export function checkAnswer(
  input: LookupInput,
  expect: Expectation,
  nativeLang: string,
  analysis: Analysis,
): string[] {
  const problems: string[] = [];
  const compare = (name: string, actual: unknown, expected: unknown) => {
    if (expected !== undefined && actual !== expected) {
      problems.push(`${name}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  };

  compare("status", analysis.status, expect.status);
  compare("correctedSpelling", analysis.correctedSpelling, expect.correctedSpelling);
  compare("detectedLanguage", primaryLanguage(analysis.detectedLanguage), expect.detectedLanguage);
  if (analysis.status !== "ok" || expect.status !== "ok") {
    return problems;
  }

  compare("lemma", analysis.lemma, expect.lemma);
  compare("entryType", analysis.entryType, expect.entryType);
  compare("gender", analysis.gender, expect.gender);
  compare("article", analysis.article, expect.article);
  compare("fixedPreposition", analysis.senses[0]?.fixedPreposition, expect.fixedPreposition);

  const parts = analysis.senses.map((sense) => sense.partOfSpeech);
  const missing = expect.partsOfSpeech?.filter((part) => !parts.includes(part)) ?? [];
  if (missing.length > 0) {
    problems.push(`partsOfSpeech: no ${missing.join(", ")} in ${parts.join(", ")}`);
  }
  const register = analysis.senses[0]?.register;
  if (expect.register && register && !expect.register.includes(register)) {
    problems.push(`register: expected ${expect.register.join(" or ")}, got ${register}`);
  }

  const letter = nativeLetter(nativeLang);
  const native = {
    inputFormNote: analysis.inputFormNote,
    definitionL1: analysis.senses[0]?.definitionL1,
  };
  for (const [name, value] of Object.entries(native)) {
    if (value && letter && !letter.test(value)) {
      problems.push(`${name}: not in the native language: "${value}"`);
    }
  }

  const translations = analysis.senses.flatMap((sense) => sense.translations);
  const accepted = expect.translation;
  if (accepted && !translations.some((t) => accepted.some((a) => t.toLowerCase().includes(a)))) {
    problems.push(`translation: none of ${accepted.join(", ")} in "${translations.join(", ")}"`);
  }

  for (const translation of translations.filter(hasStressMark)) {
    problems.push(`translation: the stress is marked in "${translation}"`);
  }

  const examples = analysis.senses.flatMap((sense) => sense.examples);
  for (const { text, targetParts } of examples) {
    if (splitByTarget(text, targetParts) === null) {
      problems.push(`targetParts: ${JSON.stringify(targetParts)} not found in "${text}"`);
    }
  }
  if (input.context !== undefined) {
    if (analysis.senses.length !== 1) {
      problems.push(
        `senses: expected only the one from the context, got ${analysis.senses.length}`,
      );
    }
    compare("first example", examples[0]?.text, input.context);
  }
  return problems;
}

/** With an accent mark that is not a part of a letter, or with a capital letter: "мУка". */
function hasStressMark(text: string): boolean {
  return /\u0301|\p{Ll}\p{Lu}/u.test(text.normalize("NFC"));
}
