import { expect, it } from "vitest";
import { parseVoiceKey } from "./parse-voice-key.ts";

it.each([
  [
    "en_GB-southern_english_female-medium",
    { language: "en", region: "GB", name: "southern_english_female", quality: "medium" },
  ],
  ["de_DE-eva_k-x_low", { language: "de", region: "DE", name: "eva_k", quality: "x_low" }],
  ["en_US-glados", undefined],
  ["fr_FR-tjiho-model1", undefined],
])("reads %s", (key, parts) => {
  expect(parseVoiceKey(key)).toEqual(parts);
});
