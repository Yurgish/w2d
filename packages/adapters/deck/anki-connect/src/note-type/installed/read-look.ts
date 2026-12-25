import type { DeckError, Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import type { CardLook, NoteType } from "#note-type/note-type.types.ts";

const Templates = z.record(z.string(), z.object({ Front: z.string(), Back: z.string() }));
const Styling = z.object({ css: z.string() });

/** Only our templates: a card that the user added is not our business. */
export async function readLook(
  connection: AnkiConnection,
  { name, templates }: Pick<NoteType, "name" | "templates">,
): Promise<Result<CardLook, DeckError>> {
  const params = { modelName: name };
  const [sides, styling] = await Promise.all([
    callAnki(connection, "modelTemplates", params, Templates),
    callAnki(connection, "modelStyling", params, Styling),
  ]);
  if (!sides.ok) {
    return sides;
  }
  if (!styling.ok) {
    return styling;
  }
  return ok({
    css: styling.value.css,
    templates: templates.flatMap((template) => {
      const found = sides.value[template.name];
      return found ? { name: template.name, front: found.Front, back: found.Back } : [];
    }),
  });
}
