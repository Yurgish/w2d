import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { voiceFolder } from "#engine/piper-folders.ts";
import { createPiperSource } from "./create-piper-source.ts";

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(folder, { recursive: true }));

it("offers to say a word of its language in a synthetic voice", async () => {
  const source = createPiperSource({ folder, voice: "en_GB-alba-medium", speaker: 0 });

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
  const source = createPiperSource({ folder, voice: "en_GB-alba-medium", speaker: 0 });
  const recording = { id: "word", accent: null, synthetic: true };

  expect(await source.loadRecording(recording)).toMatchObject({
    error: { code: "unavailable", message: expect.stringContaining("not installed") },
  });
});

it("fails before it starts the engine when the voice has no such speaker", async () => {
  const dir = voiceFolder(folder, "en_GB-alba-medium");
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "en_GB-alba-medium.onnx"), "");
  const source = createPiperSource({ folder, voice: "en_GB-alba-medium", speaker: 3 });

  expect(await source.loadRecording({ id: "word", accent: null, synthetic: true })).toMatchObject({
    error: { message: expect.stringContaining("no speaker 3") },
  });
});
