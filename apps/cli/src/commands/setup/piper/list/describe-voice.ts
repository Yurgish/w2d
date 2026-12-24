import type { Voice } from "@w2d/pronunciation-piper";
import { findRecommended } from "./find-recommended.ts";
import { nameSpeaker } from "./name-speaker.ts";

/** A star marks a recommended voice. */
export function describeVoice(voice: Voice, current?: string): string {
  const note = findRecommended(voice)?.note;
  return [
    note === undefined ? voice.key : `★ ${voice.key}`,
    megabytes(voice),
    ...(note === undefined ? [] : [note]),
    ...(voice.key === current ? ["in use"] : []),
    ...(voice.speakers === undefined ? ["not on the Piper site, no sample"] : []),
    ...describeSpeakers(voice),
  ].join(" · ");
}

export function megabytes({ size }: Voice): string {
  return `${Math.ceil(size / 1e6)} MB`;
}

/** "8 speakers, ★ 1 angry": the recommended ones are worth hearing first. */
function describeSpeakers(voice: Voice): string[] {
  const names = voice.speakers?.map(({ name }) => name) ?? [];
  if (names.length <= 1) {
    return [];
  }
  const recommended = (findRecommended(voice)?.speakers ?? []).map(({ number }) =>
    nameSpeaker(names, number),
  );
  const count = `${names.length} speakers`;
  return [recommended.length > 0 ? `${count}, ★ ${recommended.join(", ")}` : count];
}
