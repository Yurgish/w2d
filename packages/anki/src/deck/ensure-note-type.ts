import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "../connection/call-anki.ts";
import type { AnkiConnection, AnkiError } from "../connection/call-anki.types.ts";
import type { NoteType } from "../note-type/note-type.types.ts";

/** An existing note type is never changed: the user may have edited its templates. */
export async function ensureNoteType(
  connection: AnkiConnection,
  { name, fields, templates, css }: NoteType,
): Promise<Result<unknown, AnkiError>> {
  const names = await callAnki(connection, "modelNames", {}, z.array(z.string()));
  if (!names.ok) {
    return names;
  }

  if (!names.value.includes(name)) {
    const params = {
      modelName: name,
      inOrderFields: fields,
      css,
      isCloze: false,
      cardTemplates: templates.map((template) => ({
        Name: template.name,
        Front: template.front,
        Back: template.back,
      })),
    };
    return callAnki(connection, "createModel", params, z.unknown());
  }

  const existing = await callAnki(
    connection,
    "modelFieldNames",
    { modelName: name },
    z.array(z.string()),
  );
  if (!existing.ok) {
    return existing;
  }

  const missing = fields.filter((field) => !existing.value.includes(field));
  if (missing.length === 0) {
    return ok(undefined);
  }
  return err({
    code: "note_type_mismatch",
    message: `Note type "${name}" has no fields: ${missing.join(", ")}`,
  });
}
