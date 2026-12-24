import { expect, it } from "vitest";
import { PiperVoice } from "./piper-voice.schema.ts";

it("reads just a voice as its first speaker", () => {
  expect(PiperVoice.parse("en_GB-alba-medium")).toEqual({ voice: "en_GB-alba-medium", speaker: 0 });
  expect(PiperVoice.parse({ voice: "en_US-libritts_r-medium", speaker: 12 })).toEqual({
    voice: "en_US-libritts_r-medium",
    speaker: 12,
  });
  expect(PiperVoice.safeParse({ voice: "en_US-libritts_r-medium", speaker: -1 }).success).toBe(
    false,
  );
});
