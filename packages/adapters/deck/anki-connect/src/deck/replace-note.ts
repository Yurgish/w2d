import type { DeckError, ExistingNote, Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { CARD_KINDS } from "#card-kinds/card-kinds.ts";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import type { NoteDraft } from "#note/build-note.types.ts";
import { isOwnTag } from "#note/build-tags.ts";
import { GAP } from "#note-type/gap-template.ts";
import { storeFiles } from "./store-media.ts";

/**
 * What the new note knows nothing about. Without a field that enables a card, Anki would offer
 * to delete the card with its history.
 */
const KEPT: ReadonlySet<string> = new Set([
  "ExampleMasked",
  ...[...CARD_KINDS, GAP].flatMap(({ enabledBy }) => enabledBy ?? []),
]);

/** Keeps the tags of the user too, and a picture that is already there. */
export async function replaceNote(
  connection: AnkiConnection,
  existing: ExistingNote,
  { fields, tags, media }: NoteDraft,
): Promise<Result<undefined, DeckError>> {
  const keepsImage = Boolean(existing.fields.Image) || fields.Image === "";
  const written = Object.entries(fields).filter(
    ([name]) => !KEPT.has(name) && !(name === "Image" && keepsImage),
  );
  const used = media.filter(({ fileName }) =>
    written.some(([, content]) => content.includes(fileName)),
  );
  const stored = await storeFiles(connection, used);
  if (!stored.ok) {
    return stored;
  }

  const note = {
    id: existing.id,
    fields: Object.fromEntries(written),
    tags: [...new Set([...existing.tags.filter((tag) => !isOwnTag(tag)), ...tags])],
  };
  const updated = await callAnki(connection, "updateNote", { note }, z.unknown());
  return updated.ok ? ok(undefined) : updated;
}
