import type { WordPronunciation } from "@w2d/core";
import type { PronunciationCase } from "./pronunciation-set.schema.ts";

export function checkPronunciation(
  expect: PronunciationCase["expect"],
  found: WordPronunciation | undefined,
): string[] {
  return (["transcription", "audio"] as const).flatMap((part) => {
    const got = found ? describe(found, part) : "nothing";
    return expect[part].includes(got)
      ? []
      : [`${part}: expected ${expect[part].join(" or ")}, got ${got}`];
  });
}

function describe({ transcription, audio }: WordPronunciation, part: "transcription" | "audio") {
  if (part === "transcription") {
    return transcription.ok ? transcription.value.value : transcription.error;
  }
  return audio.ok ? fileName(audio.value.value.pageUrl) : audio.error;
}

/** From `https://commons.wikimedia.org/wiki/File:En-us-bow.ogg`. */
function fileName(pageUrl: string | null): string {
  return decodeURIComponent(pageUrl?.split("File:").at(-1) ?? "a file without a page");
}
