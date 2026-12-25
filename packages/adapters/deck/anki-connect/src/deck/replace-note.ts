import type { DeckError, ExistingNote, Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { CARD_KINDS } from "#card-kinds/card-kinds.ts";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import type { NoteDraft } from "#note/build-note.types.ts";
import { isOwnTag } from "#note/build-tags.ts";
import { GAP } from "#note-type/gap-template.ts";
import { storeFile } from "./store-media.ts";

/**
 * What the new note knows nothing about. Without a field that enables a card, Anki would offer
 * to delete the card with its history.
 */
const KEPT: ReadonlySet<string> = new Set([
  "Image",
  "ExampleMasked",
  ...[...CARD_KINDS, GAP].flatMap(({ enabledBy }) => enabledBy ?? []),
]);

/** Keeps the tags of the user too. */
export async function replaceNote(
  connection: AnkiConnection,
  existing: ExistingNote,
  { fields, tags, media }: NoteDraft,
): Promise<Result<undefined, DeckError>> {
  if (media) {
    const stored = await storeFile(connection, media);
    if (!stored.ok) {
      return stored;
    }
  }

  const note = {
    id: existing.id,
    fields: Object.fromEntries(Object.entries(fields).filter(([name]) => !KEPT.has(name))),
    tags: [...new Set([...existing.tags.filter((tag) => !isOwnTag(tag)), ...tags])],
  };
  const updated = await callAnki(connection, "updateNote", { note }, z.unknown());
  return updated.ok ? ok(undefined) : updated;
}
