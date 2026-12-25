/**
 * In Anki's order: it looks for duplicates by the first field. Adding a field later forces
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

/**
 * Fields of the note types for one language. `NOTE_FIELDS` stay as they are: a note type that
 * is already in Anki does not get new fields.
 */
export const CARD_FIELDS = [...NOTE_FIELDS, "Senses", "SenseData", "AddGap"] as const;
export type CardField = (typeof CARD_FIELDS)[number];
