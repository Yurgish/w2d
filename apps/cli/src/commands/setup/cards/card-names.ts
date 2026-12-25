import type {
  BlockId,
  CardKindId,
  LabelChoice,
  PresetId,
  SensePartId,
} from "@w2d/deck-anki-connect";
import type { DefinitionChoice } from "./definitions.ts";

export const PRESET_NAMES: Readonly<Record<PresetId, string>> = {
  minimal: "Minimal: the word, its audio, the translation, and examples",
  standard: "Standard: also the definition, the forms, and synonyms",
  full: "Full: everything the note has",
};

export const CARD_NAMES: Readonly<Record<CardKindId, string>> = {
  forward: "Card from the word to its meaning",
  reverse: "Reversed card, from the meaning to the word",
};

export const BLOCK_NAMES: Readonly<Record<BlockId, string>> = {
  word: "the word",
  partOfSpeech: "part of speech",
  reading: "transcription",
  audio: "audio",
  example: "an example for each meaning",
  translation: "the translation",
  senses: "the meanings",
  forms: "gender and forms",
  context: "the sentence where you met the word",
  notes: "notes, like a literal translation",
  image: "your picture",
};

export const PART_NAMES: Readonly<Record<SensePartId, string>> = {
  translation: "the translation",
  definition: "definition in the language you learn",
  definitionNative: "definition in your language",
  examples: "examples",
  exampleTranslation: "translation of the examples, if they are there too",
  synonyms: "synonyms",
  antonyms: "antonyms",
  register: "where the word is used, like informal or medicine",
};

export const DEFINITION_NAMES: Readonly<Record<DefinitionChoice, string>> = {
  learning: "In the language you learn",
  native: "In your language",
  both: "In both",
};

export const LABEL_NAMES: Readonly<Record<LabelChoice, string>> = {
  learning: "In the language you learn",
  native: "In your language",
  english: "In English",
};
