import type { ImageFile } from "@w2d/core";
import { fnv1a } from "#shared/fnv1a.ts";
import type { NoteMedia } from "./note-media.types.ts";

/** Without the word in the name: the words of one picture share one file. */
export function buildImage({ data, extension }: ImageFile): { html: string; media: NoteMedia } {
  const fileName = `w2d_image_${fnv1a(data)}.${extension}`;
  return { html: `<img src="${fileName}">`, media: { fileName, data } };
}
