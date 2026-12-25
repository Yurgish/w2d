import type { DeckError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { z } from "zod";
import { AnkiConnectOptions } from "#connection/anki-connect-options.schema.ts";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiDeps } from "#deck/connect-deck.types.ts";
import { hashLook } from "#note-type/hash-look.ts";
import type { CardLook } from "#note-type/note-type.types.ts";
import { readLook } from "./read-look.ts";

/**
 * Replaces the look of the note type `name`; its notes, fields, and other cards stay.
 * The styles with the signature go last: if the connection breaks before them, the hash does
 * not fit, so the half-changed look counts as edited and is not replaced without asking.
 */
export async function writeLook(
  options: AnkiConnectOptions,
  name: string,
  { templates, css }: CardLook,
  deps: AnkiDeps = {},
): Promise<Result<undefined, DeckError>> {
  const connection = { ...AnkiConnectOptions.parse(options), ...deps };
  const sides = Object.fromEntries(
    templates.map(({ name: card, front, back }) => [card, { Front: front, Back: back }]),
  );
  const changes = [
    ["updateModelTemplates", { name, templates: sides }],
    ["updateModelStyling", { name, css }],
  ] as const;
  for (const [action, model] of changes) {
    const changed = await callAnki(connection, action, { model }, z.unknown());
    if (!changed.ok) {
      return changed;
    }
  }

  // AnkiConnect says nothing about a template whose name it does not find.
  const written = await readLook(connection, { name, templates });
  if (!written.ok) {
    return written;
  }
  return hashLook(written.value) === hashLook({ templates, css })
    ? ok(undefined)
    : err({
        code: "rejected",
        message: `Anki did not take the whole look of "${name}": maybe a card was renamed or deleted`,
      });
}
