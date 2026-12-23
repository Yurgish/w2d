import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { createPiperSource } from "./create-piper-source.ts";

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(folder, { recursive: true }));

it("offers to say a word of its language in a synthetic voice", async () => {
  const source = createPiperSource({ folder, voice: "en_GB-alba-medium" });

  expect(await source.findWord({ lemma: "give up", language: "en" })).toEqual({
    ok: true,
    value: {
      pronunciations: [
        {
          partsOfSpeech: [],
          transcriptions: [],
          recordings: [
            {
              id: "give up",
              accent: { label: "United Kingdom", regions: ["GB"] },
              synthetic: true,
            },
          ],
        },
      ],
      isComplete: true,
    },
  });
  expect(await source.findWord({ lemma: "Haus", language: "de" })).toEqual({
    ok: true,
    value: null,
  });
});

it("fails to say a word when the voice is not installed", async () => {
  const source = createPiperSource({ folder, voice: "en_GB-alba-medium" });
  const recording = { id: "word", accent: null, synthetic: true };

  expect(await source.loadRecording(recording)).toMatchObject({
    error: { code: "unavailable", message: expect.stringContaining("not installed") },
  });
});
