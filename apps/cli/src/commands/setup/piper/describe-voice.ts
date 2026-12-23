import { primaryLanguage } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import { RECOMMENDED_VOICES } from "./recommended-voices.ts";

export function describeVoice(voice: Voice): string {
  const note = RECOMMENDED_VOICES[primaryLanguage(voice.language)]?.find(
    ({ key }) => key === voice.key,
  )?.note;
  return [
    voice.key,
    megabytes(voice),
    ...(note ? [`recommended: ${note}`] : []),
    ...(voice.sample === undefined ? ["not on the Piper site, no sample"] : []),
  ].join(" · ");
}

export function megabytes({ size }: Voice): string {
  return `${Math.ceil(size / 1e6)} MB`;
}
