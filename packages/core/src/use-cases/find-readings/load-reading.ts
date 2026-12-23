import type { Reading, SenseToPronounce } from "#domain/pronunciation/reading.types.ts";
import type { AudioFile } from "#domain/pronunciation/word-entry.types.ts";
import type { WordPronunciation } from "#domain/pronunciation/word-pronunciation.types.ts";
import { err, ok } from "#domain/shared/result.ts";
import type { AudioEncoder } from "#ports/audio-encoder.port.ts";
import type { FindReadingsDeps } from "./find-readings.types.ts";

/** Loads the audio. Apart from the search, because the user may not want every reading. */
export async function loadReading(
  { transcription, recording }: Reading<SenseToPronounce>,
  { sources, encoder }: Pick<FindReadingsDeps, "sources" | "encoder">,
): Promise<WordPronunciation> {
  if (!recording.ok) {
    return { transcription, audio: recording };
  }
  const source = sources.find(({ name }) => name === recording.value.source);
  const loaded = await source?.loadRecording(recording.value.value);
  if (!loaded?.ok) {
    return { transcription, audio: err("source_failed") };
  }
  const file = await encode(loaded.value, encoder);
  return { transcription, audio: ok({ ...recording.value, value: file }) };
}

/** A file that cannot be encoded still plays, only it is bigger. */
async function encode(file: AudioFile, encoder: AudioEncoder | undefined): Promise<AudioFile> {
  if (encoder === undefined || file.extension === encoder.extension) {
    return file;
  }
  const encoded = await encoder.encode(file);
  return encoded.ok ? encoded.value : file;
}
