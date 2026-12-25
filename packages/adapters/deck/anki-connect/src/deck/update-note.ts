import type { DeckError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { z } from "zod";
import { AnkiConnectOptions } from "#connection/anki-connect-options.schema.ts";
import { callAnki } from "#connection/call-anki.ts";
import { hashFields } from "#note/text/hash-fields.ts";
import type { AnkiDeps } from "./connect-deck.types.ts";
import type { FoundNote } from "./search/found-note.types.ts";
import { getNotes } from "./search/get-notes.ts";

/** Writes only the fields of `next`, then reads the note again to be sure of the result. */
export async function updateNote(
  options: AnkiConnectOptions,
  note: FoundNote,
  next: Readonly<Record<string, string>>,
  deps: AnkiDeps = {},
): Promise<Result<undefined, DeckError>> {
  const connection = { ...AnkiConnectOptions.parse(options), ...deps };
  const params = { note: { id: note.id, fields: next } };
  const written = await callAnki(connection, "updateNoteFields", params, z.unknown());
  if (!written.ok) {
    return written;
  }

  const saved = await getNotes(connection, [note.id]);
  if (!saved.ok) {
    return saved;
  }
  const [after] = saved.value;
  if (!after) {
    return err({ code: "rejected", message: "The note is not in Anki any more" });
  }
  const problems = findProblems(note, next, after);
  return problems.length === 0
    ? ok(undefined)
    : err({ code: "rejected", message: `After the change Anki has other ${problems.join(", ")}` });
}

function findProblems(
  before: FoundNote,
  next: Readonly<Record<string, string>>,
  after: FoundNote,
): string[] {
  const wanted = hashFields(next);
  const actual = hashFields(after.fields);
  const cards = new Set(after.cards);
  const hasSameCards =
    cards.size === before.cards.length && before.cards.every((card) => cards.has(card));
  return [
    ...Object.keys(wanted).filter((name) => wanted[name] !== actual[name]),
    ...(hasSameCards ? [] : ["cards"]),
  ];
}
