import { expect, it } from "vitest";
import { withoutPiper, withPiperVoice } from "./piper-settings.ts";

it("adds the voice after the sources and keeps the other settings", () => {
  const file = { log: { limit: 5 }, pronunciation: { transcription: "both" } };

  expect(withPiperVoice(file, "en-GB", { voice: "en_GB-alba-medium", speaker: 0 })).toEqual({
    log: { limit: 5 },
    pronunciation: {
      transcription: "both",
      sources: ["wikimedia", "piper"],
      piper: { voices: { "en-GB": "en_GB-alba-medium" } },
    },
  });
});

it("does not add it twice and keeps the voices of other languages", () => {
  const file = {
    pronunciation: { sources: ["piper"], piper: { voices: { de: "de_DE-thorsten-medium" } } },
  };

  expect(
    withPiperVoice(file, "en", { voice: "en_US-joe-medium", speaker: 0 }).pronunciation,
  ).toEqual({
    sources: ["piper"],
    piper: { voices: { de: "de_DE-thorsten-medium", en: "en_US-joe-medium" } },
  });
});

it("keeps a speaker other than the first one with the voice", () => {
  const choice = { voice: "en_US-libritts_r-medium", speaker: 12 };

  expect(withPiperVoice({}, "en", choice).pronunciation).toMatchObject({
    piper: { voices: { en: choice } },
  });
});

it("turns it off everywhere but keeps the voices", () => {
  const file = {
    pronunciation: {
      sources: ["wikimedia", "piper"],
      sourcesByLanguage: { en: ["piper", "wikimedia"] },
      piper: { voices: { en: "en_US-joe-medium" } },
    },
  };

  expect(withoutPiper(file).pronunciation).toEqual({
    sources: ["wikimedia"],
    sourcesByLanguage: { en: ["wikimedia"] },
    piper: { voices: { en: "en_US-joe-medium" } },
  });
  expect(withoutPiper({})).toEqual({});
});
