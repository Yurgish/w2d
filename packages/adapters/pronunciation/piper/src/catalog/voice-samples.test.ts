import { expect, it, vi } from "vitest";
import { listSamples, speakersOnSite } from "./voice-samples.ts";

const parts = {
  language: "de",
  region: "DE",
  name: "thorsten_emotional",
  quality: "medium",
} as const;
const folder = "https://rhasspy.github.io/piper-samples/samples/de/de_DE/thorsten_emotional/medium";

it("gives each speaker of a voice on the site its name and sample", () => {
  const samples = {
    "de_DE-thorsten_emotional-medium": { num_speakers: 2, speaker_id_map: { angry: 1 } },
  };

  expect(speakersOnSite(samples, "de_DE-thorsten_emotional-medium", parts)).toEqual([
    { name: "0", sample: `${folder}/speaker_0.mp3` },
    { name: "angry", sample: `${folder}/speaker_1.mp3` },
  ]);
  expect(speakersOnSite(samples, "de_DE-glados-medium", parts)).toBeUndefined();
});

it("knows no samples when the site does not answer", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(null, { status: 500 }));

  expect(await listSamples("test", fetch)).toEqual({});
});
