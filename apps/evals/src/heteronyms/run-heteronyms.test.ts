import type { Pronunciation, WordSource } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { expect, it, vi } from "vitest";
import { HeteronymSet } from "./heteronym-set.schema.ts";
import { runHeteronyms } from "./run-heteronyms.ts";

const say = (ipa: string): Pronunciation => ({
  partsOfSpeech: ["noun"],
  transcriptions: [{ ipa, accent: null }],
  recordings: [],
});
const source: WordSource = {
  name: "stub",
  findWord: async () => ok({ pronunciations: [say("/boʊ/"), say("/baʊ/")], isComplete: true }),
  loadRecording: vi.fn(),
};
const sense = (translation: string, ipa: string) => ({
  partOfSpeech: "noun",
  translations: [translation],
  definition: "",
  expect: [ipa],
});
const set = HeteronymSet.parse({
  style: "simple",
  cases: [
    { lemma: "bow", language: "en", senses: [sense("лук", "/boʊ/"), sense("уклін", "/baʊ/")] },
  ],
});

it("compares the pronunciation of every meaning", async () => {
  const matches = [
    { sense: 1, rhymesWith: "", pronunciation: 1 },
    { sense: 2, rhymesWith: "", pronunciation: 1 },
  ];
  const llm = { generateStructured: async () => ok({ matches }) };
  expect(await runHeteronyms(set, source, llm, 0, vi.fn())).toEqual([
    { lemma: "bow", calls: 1, problems: ["уклін: expected /baʊ/, got /boʊ/"] },
  ]);
});

it("shows the error of the AI", async () => {
  const error = { code: "rate_limited" as const, message: "later" };
  const llm = { generateStructured: async () => err(error) };
  const [result] = await runHeteronyms(set, source, llm, 0, vi.fn());
  expect(result?.problems[0]).toBe("rate_limited: later");
  expect(result?.problems).toHaveLength(3);
});
