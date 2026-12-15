/**
 * Fields of the note type, in Anki's order. Anki sorts notes and looks for
 * duplicates by the first one. Adding a field to an existing note type forces
 * a full AnkiWeb sync, so fields that are not filled yet are listed too.
 */
export const NOTE_FIELDS = [
  "Word",
  "Reading",
  "PartOfSpeech",
  "Forms",
  "Translation",
  "Definition",
  "DefinitionNative",
  "Examples",
  "ExampleMasked",
  "Synonyms",
  "Antonyms",
  "Context",
  "Notes",
  "Audio",
  "AudioSource",
  "Image",
  "AddReverse",
  "W2dMeta",
] as const;
export type NoteField = (typeof NOTE_FIELDS)[number];
