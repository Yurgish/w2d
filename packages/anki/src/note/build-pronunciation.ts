import type { WordPronunciation } from "@w2d/core";
import { formatAudioSource } from "../format/format-audio-source.ts";
import type { PronunciationPart } from "./build-pronunciation.types.ts";
import { describeOrigin } from "./describe-origin.ts";
import { nameAudioFile } from "./name-audio-file.ts";

/** The part of a note that comes from dictionaries and not from the AI. */
export function buildPronunciation(
  pronunciation: WordPronunciation | undefined,
  lemma: string,
  language: string,
): PronunciationPart {
  if (pronunciation === undefined) {
    return { ipa: "", audio: "", audioSource: "" };
  }

  const { transcription, audio } = pronunciation;
  const ipa = transcription.ok ? transcription.value.value : "";
  const origin = describeOrigin(pronunciation);
  if (!audio.ok) {
    return { ipa, audio: "", audioSource: "", origin };
  }

  const file = audio.value.value;
  const fileName = nameAudioFile(file, lemma, language);
  return {
    ipa,
    audio: `[sound:${fileName}]`,
    audioSource: formatAudioSource(audio.value),
    origin,
    media: { fileName, data: file.data },
  };
}
