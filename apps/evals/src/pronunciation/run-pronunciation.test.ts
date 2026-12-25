import type { WordSource } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { expect, it, vi } from "vitest";
import { PronunciationSet } from "./pronunciation-set.schema.ts";
import { runPronunciation } from "./run-pronunciation.ts";

const accent = { label: "US", regions: ["US"] };
const source: WordSource = {
  name: "stub",
  findWord: async ({ lemma }) =>
    lemma === "blorft"
      ? ok(null)
      : ok({
          pronunciations: [
            {
              partsOfSpeech: ["noun"],
              transcriptions: [{ ipa: "/boʊ/", accent }],
              recordings: [{ id: "bow.ogg", accent, synthetic: false }],
            },
          ],
          isComplete: true,
        }),
  loadRecording: async () =>
    ok({
      data: new Uint8Array(),
      extension: "mp3",
      author: null,
      license: null,
      pageUrl: "https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-A%C3%A9-bow.wav",
      synthetic: false,
    }),
};
const right = { transcription: ["/boʊ/"], audio: ["LL-Q1860_(eng)-Aé-bow.wav"] };
const wrong = { ...right, transcription: ["/baʊ/"] };
const nothing = { transcription: ["not_found"], audio: ["not_found"] };

async function run(item: object, from = source) {
  const set = PronunciationSet.parse({
    style: "simple",
    cases: [{ lemma: "bow", language: "en", partsOfSpeech: ["noun"], ...item }],
  });
  const onResult = vi.fn<Parameters<typeof runPronunciation>[2]>();
  await runPronunciation(set, from, onResult, 0);
  const [, verdict, problems] = onResult.mock.calls[0] ?? [];
  return { verdict, problems };
}

it("compares the transcription and the file", async () => {
  expect(await run({ expect: right })).toEqual({ verdict: "ok", problems: [] });
  expect(await run({ expect: wrong })).toEqual({
    verdict: "FAIL",
    problems: ["transcription: expected /baʊ/, got /boʊ/"],
  });
});

it("accepts a reason when there must be no pronunciation", async () => {
  expect(await run({ lemma: "blorft", expect: nothing })).toMatchObject({ verdict: "ok" });
});

it("does not take a broken source for a missing word", async () => {
  const findWord = async () => err({ code: "unavailable" as const, message: "timeout" });
  expect(await run({ expect: nothing }, { ...source, findWord })).toMatchObject({
    verdict: "FAIL",
  });
});

it("tells when a known problem is gone", async () => {
  expect(await run({ expect: wrong, knownProblem: "why" })).toMatchObject({ verdict: "known" });
  expect(await run({ expect: right, knownProblem: "why" })).toMatchObject({ verdict: "FIXED" });
});
