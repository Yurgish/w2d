import type { DeckError, Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import type { NoteMedia } from "#note/note-media.types.ts";

/**
 * Stores nothing if Anki will refuse the note, e.g. a duplicate: the files would be left unused.
 * The `audio` parameter of `addNote` is not used, because it writes its errors into the fields.
 */
export async function storeMedia(
  connection: AnkiConnection,
  note: object,
  media: readonly NoteMedia[],
): Promise<Result<unknown, DeckError>> {
  if (media.length === 0) {
    return ok(undefined);
  }
  const canAdd = await callAnki(connection, "canAddNotes", { notes: [note] }, z.array(z.boolean()));
  if (!canAdd.ok || !canAdd.value[0]) {
    return canAdd.ok ? ok(undefined) : canAdd;
  }
  return storeFiles(connection, media);
}

/** Stops at the first file that Anki does not take. */
export async function storeFiles(
  connection: AnkiConnection,
  media: readonly NoteMedia[],
): Promise<Result<unknown, DeckError>> {
  for (const { fileName, data } of media) {
    const stored = await callAnki(
      connection,
      "storeMediaFile",
      { filename: fileName, data: toBase64(data) },
      z.literal(fileName),
    );
    if (!stored.ok) {
      return stored;
    }
  }
  return ok(undefined);
}

function toBase64(data: Uint8Array): string {
  return btoa(Array.from(data, (byte) => String.fromCharCode(byte)).join(""));
}
