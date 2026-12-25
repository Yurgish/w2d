import type { NoteFormat } from "./build-note.types.ts";

/** By the names of the fields that a note or a note type has. */
export function noteFormat(fields: readonly string[]): NoteFormat {
  return fields.includes("Senses") ? "by-language" : "vocab-v1";
}
