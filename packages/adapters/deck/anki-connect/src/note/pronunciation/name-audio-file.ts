import type { AudioFile } from "@w2d/core";

/** Anki cuts names longer than 120 bytes, and a letter can take three. */
const MAX_LEMMA_LENGTH = 25;

/**
 * In lower case, because Anki saves files so and would return another name than we asked for.
 * The same audio of the same word always gets the same name, so Anki keeps one copy.
 */
export function nameAudioFile(
  { data, extension }: AudioFile,
  lemma: string,
  language: string,
): string {
  const name = lemma
    .toLowerCase()
    .normalize("NFC")
    .replaceAll(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .slice(0, MAX_LEMMA_LENGTH);
  return `w2d_${language}_${name}_${hash(data)}.${extension}`;
}

/** FNV-1a: it only has to tell recordings of one word apart. */
function hash(data: Uint8Array): string {
  let value = 0x811c9dc5;
  for (const byte of data) {
    value = Math.imul(value ^ byte, 0x01000193);
  }
  return (value >>> 0).toString(16).padStart(8, "0");
}
