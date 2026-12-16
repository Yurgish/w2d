import type { Result } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "../connection/call-anki.ts";
import type { AnkiConnection, AnkiError } from "../connection/call-anki.types.ts";
import type { NoteDraft } from "../note/build-note.types.ts";
import { isOwnTag } from "../note/build-tags.ts";
import type { ExistingNote } from "./open-deck.types.ts";
import { storeFile } from "./store-media.ts";

/**
 * Keeps what the new note knows nothing about: the picture, the tags of the user,
 * and the reversed card, because without it Anki would offer to delete its history.
 */
export async function replaceNote(
  connection: AnkiConnection,
  existing: ExistingNote,
  { fields, tags, media }: NoteDraft,
): Promise<Result<unknown, AnkiError>> {
  if (media) {
    const stored = await storeFile(connection, media);
    if (!stored.ok) {
      return stored;
    }
  }

  const { Image: _image, AddReverse: _addReverse, ...replaced } = fields;
  const note = {
    id: existing.id,
    fields: replaced,
    tags: [...new Set([...existing.tags.filter((tag) => !isOwnTag(tag)), ...tags])],
  };
  return callAnki(connection, "updateNote", { note }, z.unknown());
}
