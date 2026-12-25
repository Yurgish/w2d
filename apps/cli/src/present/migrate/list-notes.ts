import type { NoteFields } from "./migration.types.ts";

export function listWords(words: readonly string[]): string {
  return words.map((word) => `"${word}"`).join(", ");
}

export function listFields(notes: readonly NoteFields[]): string {
  return notes.map(({ word, fields }) => `"${word}" (${fields.join(", ")})`).join(", ");
}
