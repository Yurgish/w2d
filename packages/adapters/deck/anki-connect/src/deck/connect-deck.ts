import type { DeckError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { z } from "zod";
import { AnkiConnectOptions } from "#connection/anki-connect-options.schema.ts";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import type { NoteType } from "#note-type/note-type.types.ts";
import { VOCAB_V1 } from "#note-type/vocab-v1.ts";
import type { AnkiDeps, DraftDeck } from "./connect-deck.types.ts";
import { ensureNoteType } from "./ensure-note-type.ts";
import { findSameWord } from "./find-same-word.ts";
import { replaceNote } from "./replace-note.ts";
import { storeMedia } from "./store-media.ts";

export async function connectDeck(
  options: AnkiConnectOptions,
  noteType: NoteType,
  deps: AnkiDeps = {},
): Promise<Result<DraftDeck, DeckError>> {
  const { deck, ...server } = AnkiConnectOptions.parse(options);
  const connection: AnkiConnection = { ...server, ...deps };

  const ready = await ensureNoteType(connection, noteType);
  if (!ready.ok) {
    return ready;
  }

  // Does nothing if the deck exists.
  const created = await callAnki(connection, "createDeck", { deck }, z.unknown());
  if (!created.ok) {
    return created;
  }

  return ok({
    name: deck,
    findSameWord: (note) => findSameWord(connection, deck, [noteType.name, VOCAB_V1], note),
    replaceNote: (existing, note) => replaceNote(connection, existing, note),
    async addNote(draft, { allowDuplicate = false } = {}) {
      const { word, fields, tags, media } = draft;
      if (!allowDuplicate) {
        // Anki looks for duplicates only among notes of one type.
        const old = await findSameWord(connection, deck, [VOCAB_V1], draft);
        if (!old.ok) {
          return old;
        }
        if (old.value.length > 0) {
          return err({ code: "duplicate", message: `"${word}" is already in "${VOCAB_V1}"` });
        }
      }
      const note = {
        deckName: deck,
        modelName: noteType.name,
        fields,
        tags,
        options: {
          allowDuplicate,
          duplicateScope: "deck",
          duplicateScopeOptions: { deckName: deck, checkChildren: false, checkAllModels: false },
        },
      };
      if (media) {
        const stored = await storeMedia(connection, note, media);
        if (!stored.ok) {
          return stored;
        }
      }
      return callAnki(connection, "addNote", { note }, z.number());
    },
  });
}
