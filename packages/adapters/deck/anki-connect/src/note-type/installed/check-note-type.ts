import type { DeckError, Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { AnkiConnectOptions } from "#connection/anki-connect-options.schema.ts";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiDeps } from "#deck/connect-deck.types.ts";
import type { NoteType } from "#note-type/note-type.types.ts";
import { compareLook } from "./compare-look.ts";
import type { InstalledNoteType } from "./installed.types.ts";
import { readLook } from "./read-look.ts";

/** Changes nothing in Anki. */
export async function checkNoteType(
  options: AnkiConnectOptions,
  wanted: NoteType,
  deps: AnkiDeps = {},
): Promise<Result<InstalledNoteType, DeckError>> {
  const connection = { ...AnkiConnectOptions.parse(options), ...deps };
  const names = await callAnki(connection, "modelNames", {}, z.array(z.string()));
  if (!names.ok) {
    return names;
  }
  if (!names.value.includes(wanted.name)) {
    return ok({ state: "missing" });
  }
  const look = await readLook(connection, wanted);
  return look.ok ? ok({ state: compareLook(look.value, wanted), look: look.value }) : look;
}
