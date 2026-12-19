import type { WordPronunciation } from "#domain/pronunciation/word-pronunciation.types.ts";
import { err, ok } from "#domain/shared/result.ts";
import type { WordSource } from "#ports/word-source.port.ts";
import type { SenseToPronounce } from "./match-senses.types.ts";
import type { Reading } from "./reading.types.ts";

/** Loads the audio. Apart from the search, because the user may not want every reading. */
export async function loadReading(
  { transcription, recording }: Reading<SenseToPronounce>,
  sources: readonly WordSource[],
): Promise<WordPronunciation> {
  if (!recording.ok) {
    return { transcription, audio: recording };
  }
  const source = sources.find(({ name }) => name === recording.value.source);
  const loaded = await source?.loadRecording(recording.value.value);
  return {
    transcription,
    audio: loaded?.ok ? ok({ ...recording.value, value: loaded.value }) : err("source_failed"),
  };
}
