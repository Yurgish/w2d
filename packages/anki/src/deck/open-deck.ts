import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { AnkiConnectOptions } from "../connection/anki-connect-options.schema.ts";
import { callAnki } from "../connection/call-anki.ts";
import type { AnkiConnection, AnkiError } from "../connection/call-anki.types.ts";
import type { NoteType } from "../note-type/note-type.types.ts";
import { ensureNoteType } from "./ensure-note-type.ts";
import { findSameWord } from "./find-same-word.ts";
import type { AnkiDeck, AnkiDeps } from "./open-deck.types.ts";
import { replaceNote } from "./replace-note.ts";
import { storeMedia } from "./store-media.ts";

/** Call it before asking the AI: no tokens are spent when Anki is closed. */
export async function openDeck(
  options: AnkiConnectOptions,
  noteType: NoteType,
  deps: AnkiDeps = {},
): Promise<Result<AnkiDeck, AnkiError>> {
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
    findSameWord: (note) => findSameWord(connection, deck, noteType.name, note),
    replaceNote: (existing, note) => replaceNote(connection, existing, note),
    async addNote({ fields, tags, media }, { allowDuplicate = false } = {}) {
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
