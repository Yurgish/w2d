import type { Analysis } from "@w2d/core";
import { describe, expect, it } from "vitest";
import type { Expectation } from "../cases/eval-set.schema.ts";
import { checkAnswer } from "./check-answer.ts";

const input = { text: "picked it up", context: "She picked it up." };
const expectation: Expectation = {
  status: "ok",
  lemma: "pick up",
  gender: null,
  translation: ["підня"],
};

const problemsOf = (analysis: Analysis, nativeLang = "uk") =>
  checkAnswer(input, expectation, nativeLang, analysis);

function answer(targetParts: string[], changes: Partial<Analysis> = {}): Analysis {
  return {
    status: "ok",
    input: "picked it up",
    detectedLanguage: "en",
    confidence: 1,
    correctedSpelling: null,
    entryType: "phrasal_verb",
    lemma: "pick up",
    inputFormNote: null,
    reading: null,
    gender: null,
    article: null,
    forms: [],
    literalTranslation: null,
    senses: [
      {
        partOfSpeech: "verb",
        fixedPreposition: null,
        translations: ["Підняти"],
        definition: "To lift something",
        definitionL1: null,
        examples: [{ text: "She picked it up.", translation: "Вона це підняла.", targetParts }],
        register: "neutral",
        domain: null,
        synonyms: [],
        antonyms: [],
        matchesContext: true,
      },
    ],
    clarification: null,
    ...changes,
  };
}

describe("checkAnswer", () => {
  it("accepts a good answer", () => {
    expect(problemsOf(answer(["picked", "up"]))).toEqual([]);
  });

  it.each([[["up", "picked"]], [["pick up"]], [[]], [[""]]])(
    "reports target parts %j that are not in the example in this order",
    (parts) => {
      expect(problemsOf(answer(parts))).toEqual([expect.stringContaining("targetParts")]);
    },
  );

  it("reports every wrong field", () => {
    const problems = problemsOf(answer(["picked", "up"], { lemma: "pick", gender: "n" }));

    expect(problems).toEqual([
      'lemma: expected "pick up", got "pick"',
      'gender: expected null, got "n"',
    ]);
  });

  it("checks the language, the parts of speech, and the register", () => {
    const check = (changes: Partial<Expectation>, detectedLanguage: string) =>
      checkAnswer(
        input,
        { ...expectation, ...changes },
        "uk",
        answer(["picked", "up"], { detectedLanguage }),
      );

    expect(
      check({ detectedLanguage: "en", partsOfSpeech: ["verb"], register: ["neutral"] }, "en-US"),
    ).toEqual([]);
    expect(
      check({ detectedLanguage: "en", partsOfSpeech: ["verb", "noun"], register: ["slang"] }, "de"),
    ).toEqual([
      'detectedLanguage: expected "en", got "de"',
      "partsOfSpeech: no noun in verb",
      "register: expected slang, got neutral",
    ]);
  });

  it.each([
    ["мУка", true],
    ["му\u0301ка", true],
    ["Йти до НАТО", false],
  ])("checks the stress marks in %s", (translation, isMarked) => {
    const { senses } = answer(["picked", "up"]);
    const changed = senses.map((sense) => ({ ...sense, translations: ["підняти", translation] }));
    const problems = problemsOf(answer([], { senses: changed }));

    expect(problems).toEqual(isMarked ? [expect.stringContaining("the stress is marked")] : []);
  });

  it("reports a note that is not in the native language", () => {
    const note = "past tense of pick up";

    expect(problemsOf(answer(["picked", "up"], { inputFormNote: note }))).toEqual([
      `inputFormNote: not in the native language: "${note}"`,
    ]);
  });

  it("does not check the script of a language that mixes several", () => {
    expect(problemsOf(answer(["picked", "up"], { inputFormNote: "past tense" }), "ja")).toEqual([]);
  });

  it("checks only the status when the answer is not a card", () => {
    expect(problemsOf(answer([], { status: "not_found", senses: [] }))).toEqual([
      'status: expected "ok", got "not_found"',
    ]);
  });
});
