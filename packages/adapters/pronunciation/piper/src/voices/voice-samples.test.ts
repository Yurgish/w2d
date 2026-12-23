import { expect, it } from "vitest";
import { sampleUrl } from "./voice-samples.ts";

it("points at the sample of the voice", () => {
  const voice = {
    key: "en_GB-southern_english_female-low",
    language: "en-GB",
    name: "southern_english_female",
    quality: "low",
    url: "",
    sha256: "",
    size: 0,
  } as const;

  expect(sampleUrl(voice)).toBe(
    "https://rhasspy.github.io/piper-samples/samples/en/en_GB/southern_english_female/low/speaker_0.mp3",
  );
});
