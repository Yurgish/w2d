import { expect, it } from "vitest";
import type { Question } from "#adapters/attempt-log/question.schema.ts";
import { formatQuestion } from "./format-question.ts";

const bow = { ipa: "/baʊ/", translations: [["уклін"]] };

it.each<[Question, string]>([
  [
    { kind: "spelling", corrected: "ordeal", answer: "accepted" },
    'Asked: Did you mean "ordeal"? Answer: yes',
  ],
  [
    {
      kind: "option",
      question: "Що вивчити?",
      options: ["turn down", "set off"],
      answer: ["turn down", "set off"],
    },
    "Asked: Which words or phrases to learn? Answer: turn down, set off",
  ],
  [
    { kind: "readings", lemma: "bow", offered: [bow], answer: [bow] },
    'Asked: Which pronunciations of "bow"? Answer: /baʊ/ уклін',
  ],
  [
    { kind: "duplicate", word: "bow", answer: "replace" },
    'Asked: What to do with another "bow"? Answer: replace the old note',
  ],
  [
    { kind: "duplicate", word: "bow", answer: { refused: "unanswered" } },
    'Asked: What to do with another "bow"? Answer: nobody to ask',
  ],
])("formats %j", (question, text) => {
  expect(formatQuestion(question)).toBe(text);
});
