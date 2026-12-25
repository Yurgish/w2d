import type { CardLayout } from "./card-layout.types.ts";

const minimal: CardLayout = {
  forward: { front: ["word", "audio"], back: ["senses", "reading"] },
  reverse: { front: ["translation"], back: ["word", "audio", "senses", "reading"] },
  senses: ["translation", "examples"],
};

const standard: CardLayout = {
  forward: {
    front: ["word", "partOfSpeech", "reading", "audio", "example"],
    back: ["forms", "senses", "context"],
  },
  reverse: {
    front: ["translation", "partOfSpeech"],
    back: ["word", "reading", "audio", "forms", "senses", "context"],
  },
  senses: ["translation", "definition", "examples", "exampleTranslation", "synonyms"],
};

const full: CardLayout = {
  forward: { ...standard.forward, back: [...standard.forward.back, "notes", "image"] },
  reverse: { ...standard.reverse, back: [...standard.reverse.back, "notes", "image"] },
  senses: [
    "translation",
    "definition",
    "definitionNative",
    "examples",
    "exampleTranslation",
    "synonyms",
    "antonyms",
    "register",
  ],
};

export const PRESET_IDS = ["minimal", "standard", "full"] as const;
export type PresetId = (typeof PRESET_IDS)[number];
export const PRESETS: Readonly<Record<PresetId, CardLayout>> = { minimal, standard, full };
export const DEFAULT_PRESET: PresetId = "standard";
