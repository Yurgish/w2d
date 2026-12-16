import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "../connection/call-anki.ts";
import type { AnkiConnection, AnkiError } from "../connection/call-anki.types.ts";
import type { NoteMedia } from "../note/note-media.types.ts";

/**
 * Stores nothing if Anki will refuse the note, e.g. a duplicate: the file would be left unused.
 * The `audio` parameter of `addNote` is not used, because it writes its errors into the fields.
 */
export async function storeMedia(
  connection: AnkiConnection,
  note: object,
  media: NoteMedia,
): Promise<Result<unknown, AnkiError>> {
  const canAdd = await callAnki(connection, "canAddNotes", { notes: [note] }, z.array(z.boolean()));
  if (!canAdd.ok || !canAdd.value[0]) {
    return canAdd.ok ? ok(undefined) : canAdd;
  }
  return storeFile(connection, media);
}

export function storeFile(
  connection: AnkiConnection,
  { fileName, data }: NoteMedia,
): Promise<Result<unknown, AnkiError>> {
  return callAnki(
    connection,
    "storeMediaFile",
    { filename: fileName, data: toBase64(data) },
    z.literal(fileName),
  );
}

function toBase64(data: Uint8Array): string {
  return btoa(Array.from(data, (byte) => String.fromCharCode(byte)).join(""));
}
