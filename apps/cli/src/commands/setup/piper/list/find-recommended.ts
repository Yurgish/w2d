import { primaryLanguage } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import type { RecommendedVoice } from "./recommended-voices.ts";
import { RECOMMENDED_VOICES } from "./recommended-voices.ts";

export function findRecommended({ key, language }: Voice): RecommendedVoice | undefined {
  return RECOMMENDED_VOICES[primaryLanguage(language)]?.find((voice) => voice.key === key);
}
