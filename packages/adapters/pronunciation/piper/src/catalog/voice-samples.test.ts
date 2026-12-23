import { expect, it, vi } from "vitest";
import { listSamples, sampleUrl } from "./voice-samples.ts";

it("points at the sample of the voice", () => {
  const parts = {
    language: "en",
    region: "GB",
    name: "southern_english_female",
    quality: "low",
  } as const;
  expect(sampleUrl(parts)).toBe(
    "https://rhasspy.github.io/piper-samples/samples/en/en_GB/southern_english_female/low/speaker_0.mp3",
  );
});

it("knows no samples when the site does not answer", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(null, { status: 500 }));

  expect(await listSamples("test", fetch)).toEqual(new Set());
});
